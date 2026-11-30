import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_DATA_ROWS,
  MAX_PRODUCT_FILE_BYTES,
  MAX_ZIP_ENTRIES,
  MAX_ZIP_ENTRY_UNCOMPRESSED,
  PRODUCT_COLUMN_LIMIT,
  PRODUCT_FILE_TOO_BIG,
  PRODUCT_ROW_LIMIT,
  PRODUCT_SHEET_TOO_BIG,
  buildProductWorkbook,
  parseCsv,
  parseProductWorkbook,
  rowsFromTable,
} from "./product-excel";

describe("product workbook", () => {
  it("round-trips the same columns through xlsx", async () => {
    const source = [
      {
        kodeProduk: "PRD-0001",
        namaProduk: 'Pipa, 1"',
        satuan: "Batang",
        hargaDefault: 15000,
        keterangan: "Catatan",
      },
      {
        kodeProduk: "",
        namaProduk: "Tanpa kode",
        satuan: "Pcs",
        hargaDefault: 0,
        keterangan: "",
      },
    ];
    const parsed = await parseProductWorkbook(await buildProductWorkbook(source));
    assert.equal(parsed.error, undefined);
    assert.deepEqual(parsed.rows, source);
  });

  it("reads a csv with quoted commas and the same headers", async () => {
    const csv = '\uFEFFkode_produk,nama_produk,satuan,harga_default,keterangan\nPRD-0002,"Pipa, 1""",Batang,"Rp 15.000","catatan ""khusus"""\n';
    const parsed = await parseProductWorkbook(Buffer.from(csv, "utf8"));
    assert.equal(parsed.error, undefined);
    assert.deepEqual(parsed.rows, [
      {
        kodeProduk: "PRD-0002",
        namaProduk: 'Pipa, 1"',
        satuan: "Batang",
        hargaDefault: 15,
        keterangan: 'catatan "khusus"',
      },
    ]);
  });

  it("rejects the old .xls binary and a corrupt zip", async () => {
    const ole = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    const old = await parseProductWorkbook(ole);
    assert.match(old.error ?? "", /\.xls lama/);

    const zip = await parseProductWorkbook(Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00]));
    assert.match(zip.error ?? "", /tidak bisa dibaca/);
  });

  it("keeps an empty harga as zero and a broken number as invalid", () => {
    const parsed = rowsFromTable([
      ["nama", "harga"],
      ["Cat", ""],
      ["Kawat", "."],
      ["Paku", "-5"],
    ]);
    assert.deepEqual(
      parsed.rows.map((row) => row.hargaDefault),
      [0, Number.NaN, -5],
    );
    assert.equal(parseCsv("a,b\n1,2\n").length, 2);
  });

  it("ignores prototype keys instead of copying them onto objects", async () => {
    const before = Object.getOwnPropertyNames(Object.prototype);
    const parsed = rowsFromTable([
      ["__proto__", "constructor", "prototype", "nama"],
      ["polluted", "Function", "nope", "Paku"],
    ]);
    assert.equal(parsed.error, undefined);
    assert.equal(parsed.rows[0]?.namaProduk, "Paku");
    assert.deepEqual(Object.getOwnPropertyNames(Object.prototype), before);

    const fromCsv = await parseProductWorkbook(
      Buffer.from("__proto__,constructor,prototype,nama\npolluted,Function,nope,Paku\n", "utf8"),
    );
    assert.equal(fromCsv.error, undefined);
    assert.equal(fromCsv.rows[0]?.namaProduk, "Paku");
    assert.deepEqual(Object.getOwnPropertyNames(Object.prototype), before);
  });

  it("rejects a file over 2MB and a sheet with too many rows or columns", async () => {
    const huge = await parseProductWorkbook(Buffer.alloc(MAX_PRODUCT_FILE_BYTES + 1, 0x41));
    assert.equal(huge.error, PRODUCT_FILE_TOO_BIG);

    const rows = ["nama"];
    for (let index = 0; index < MAX_DATA_ROWS + 1; index += 1) rows.push("Paku");
    const tall = await parseProductWorkbook(Buffer.from(rows.join("\n"), "utf8"));
    assert.equal(tall.error, PRODUCT_ROW_LIMIT);

    const wide = Array.from({ length: 33 }, () => "x").join(",");
    const tooWide = await parseProductWorkbook(Buffer.from(`${wide}\n${wide}\n`, "utf8"));
    assert.equal(tooWide.error, PRODUCT_COLUMN_LIMIT);
  });

  it("rejects a zip whose central directory declares a huge entry or too many entries", async () => {
    const bomb = storedZip("xl/sheet.xml", Buffer.from("<worksheet/>"), MAX_ZIP_ENTRY_UNCOMPRESSED + 1);
    const oversized = await parseProductWorkbook(bomb);
    assert.equal(oversized.error, PRODUCT_SHEET_TOO_BIG);

    const crowded = storedZip("xl/sheet.xml", Buffer.from("<worksheet/>"), 4);
    crowded.writeUInt16LE(MAX_ZIP_ENTRIES + 1, crowded.length - 22 + 10);
    const many = await parseProductWorkbook(crowded);
    assert.equal(many.error, PRODUCT_SHEET_TOO_BIG);

    const named = storedZip("xl/__proto__.xml", Buffer.from("<worksheet/>"), 12);
    const proto = await parseProductWorkbook(named);
    assert.match(proto.error ?? "", /tidak bisa dibaca/);
  });
});

function storedZip(name: string, data: Buffer, declaredUncompressed: number) {
  const nameBuf = Buffer.from(name);
  const local = Buffer.alloc(30 + nameBuf.length + data.length);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  nameBuf.copy(local, 30);
  data.copy(local, 30 + nameBuf.length);

  const central = Buffer.alloc(46 + nameBuf.length);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(declaredUncompressed, 24);
  central.writeUInt16LE(nameBuf.length, 28);
  central.writeUInt32LE(0, 42);
  nameBuf.copy(central, 46);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(central.length, 12);
  eocd.writeUInt32LE(local.length, 16);
  return Buffer.concat([local, central, eocd]);
}
