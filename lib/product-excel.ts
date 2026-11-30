import ExcelJS from "exceljs-hardened";

export const PRODUCT_SHEET_HEADERS = ["kode_produk", "nama_produk", "satuan", "harga_default", "keterangan"] as const;

export type ProductExcelRow = {
  kodeProduk: string;
  namaProduk: string;
  satuan: string;
  hargaDefault: number;
  keterangan: string;
};

/** Same ceiling the upload action already enforces. */
export const MAX_PRODUCT_FILE_BYTES = 2 * 1024 * 1024;
/** Declared uncompressed size of one zip entry. A product sheet does not need more. */
export const MAX_ZIP_ENTRY_UNCOMPRESSED = 16 * 1024 * 1024;
/** Declared uncompressed size of the whole xlsx. Stops a small upload expanding without bound. */
export const MAX_ZIP_TOTAL_UNCOMPRESSED = 32 * 1024 * 1024;
export const MAX_ZIP_ENTRIES = 64;
export const MAX_DATA_ROWS = 5000;
export const MAX_COLUMNS = 32;

export const PRODUCT_FILE_TOO_BIG = "File maksimal 2MB.";
export const PRODUCT_SHEET_TOO_BIG = "File Excel terlalu besar untuk dibuka.";
export const PRODUCT_ROW_LIMIT = `Maksimal ${MAX_DATA_ROWS} baris data.`;
export const PRODUCT_COLUMN_LIMIT = `Maksimal ${MAX_COLUMNS} kolom.`;

const OLE_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0]);
const ZIP_LOCAL = 0x04034b50;
const ZIP_CENTRAL = 0x02014b50;
const ZIP_EOCD = 0x06054b50;
const UNSAFE_KEYS = new Set(["__proto__", "prototype", "constructor"]);
const XLSX_READ_OPTIONS = {
  maxEntryUncompressedSize: MAX_ZIP_ENTRY_UNCOMPRESSED,
  maxTotalUncompressedSize: MAX_ZIP_TOTAL_UNCOMPRESSED,
  maxMergeCells: 1024,
  maxDataValidationCells: MAX_DATA_ROWS * MAX_COLUMNS,
  maxDefinedNameCells: MAX_DATA_ROWS * MAX_COLUMNS,
};

class SheetLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SheetLimitError";
  }
}

function normHeader(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\w]/g, "_");
}

export function isUnsafeRecordKey(key: string) {
  const trimmed = key.trim();
  if (!trimmed) return true;
  return UNSAFE_KEYS.has(trimmed) || UNSAFE_KEYS.has(normHeader(trimmed));
}

function pick(record: Record<string, string>, aliases: string[]) {
  for (const [key, value] of Object.entries(record)) {
    if (isUnsafeRecordKey(key)) continue;
    if (aliases.includes(normHeader(key))) return value.trim();
  }
  return "";
}

function hargaFromText(raw: string) {
  const hargaDefault = Number(raw.replace(/[^\d.-]/g, "") || "0");
  return Number.isFinite(hargaDefault) ? Math.round(hargaDefault) : Number.NaN;
}

export function rowFromRecord(record: Record<string, string>): ProductExcelRow {
  const satuan = pick(record, ["satuan", "unit"]);
  return {
    kodeProduk: pick(record, ["kode_produk", "kode", "code", "sku"]),
    namaProduk: pick(record, ["nama_produk", "nama", "name", "produk", "product"]),
    satuan: satuan || "Pcs",
    hargaDefault: hargaFromText(pick(record, ["harga_default", "harga", "price", "harga_default_rp"])),
    keterangan: pick(record, ["keterangan", "catatan", "notes"]),
  };
}

export function rowsFromTable(table: string[][]): { rows: ProductExcelRow[]; error?: string } {
  if (table.length === 0) return { rows: [], error: "File kosong." };
  if (table.length > MAX_DATA_ROWS + 1) return { rows: [], error: PRODUCT_ROW_LIMIT };
  if (table.some((line) => line.length > MAX_COLUMNS)) return { rows: [], error: PRODUCT_COLUMN_LIMIT };
  const [headers, ...body] = table;
  if (!body.length) return { rows: [], error: "Tidak ada baris data. Baris pertama harus header." };
  const rows = body.map((line) => {
    const record = Object.create(null) as Record<string, string>;
    headers.forEach((header, index) => {
      const key = String(header ?? "").trim();
      if (isUnsafeRecordKey(key)) return;
      record[key] = String(line[index] ?? "");
    });
    return rowFromRecord(record);
  });
  return { rows };
}

function takeCell(row: string[], value: string) {
  if (row.length >= MAX_COLUMNS) throw new SheetLimitError(PRODUCT_COLUMN_LIMIT);
  row.push(value);
}

function takeRow(table: string[][], row: string[]) {
  if (table.length >= MAX_DATA_ROWS + 1) throw new SheetLimitError(PRODUCT_ROW_LIMIT);
  table.push(row);
}

export function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const table: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === ",") {
      takeCell(row, cell);
      cell = "";
      continue;
    }
    if (char === "\n") {
      takeCell(row, cell);
      takeRow(table, row);
      row = [];
      cell = "";
      continue;
    }
    cell += char;
  }

  if (cell.length > 0 || row.length > 0) {
    takeCell(row, cell);
    takeRow(table, row);
  }
  return table;
}

function valueToString(value: ExcelJS.CellValue): string {
  if (value == null) return "";
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "string" || typeof value === "boolean") return String(value);
  if (value instanceof Date) return "";
  if (typeof value === "object") {
    if ("richText" in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text ?? "").join("");
    }
    if ("text" in value && value.text != null) return String(value.text);
    if ("result" in value && value.result != null && typeof value.result !== "object") return String(value.result);
  }
  return "";
}

function cellText(cell: ExcelJS.Cell) {
  const value = valueToString(cell.value).trim();
  if (value) return value;
  return String(cell.text ?? "").trim();
}

function zipPartIsUnsafe(part: string) {
  if (!part) return false;
  const base = part.replace(/\.[^.]+$/, "");
  const candidates = base.length > 0 && base !== part ? [part, base] : [part];
  return candidates.some((candidate) => {
    const trimmed = candidate.trim();
    if (!trimmed) return false;
    return UNSAFE_KEYS.has(trimmed) || UNSAFE_KEYS.has(normHeader(trimmed));
  });
}

function zipNameIsUnsafe(name: string) {
  return name.split("/").some((part) => zipPartIsUnsafe(part));
}

/** Reads the central directory only. Does not inflate entry data. */
function zipLimitMessage(buffer: Buffer): string | null {
  if (buffer.length < 22 || buffer.readUInt32LE(0) !== ZIP_LOCAL) return "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv.";
  const start = Math.max(0, buffer.length - (65535 + 22));
  let eocd = -1;
  for (let index = buffer.length - 22; index >= start; index -= 1) {
    if (buffer.readUInt32LE(index) !== ZIP_EOCD) continue;
    const commentLength = buffer.readUInt16LE(index + 20);
    if (index + 22 + commentLength === buffer.length) {
      eocd = index;
      break;
    }
  }
  if (eocd < 0) return "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv.";

  const entryCount = buffer.readUInt16LE(eocd + 10);
  const cdSize = buffer.readUInt32LE(eocd + 12);
  const cdOffset = buffer.readUInt32LE(eocd + 16);
  if (entryCount === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) return PRODUCT_SHEET_TOO_BIG;
  if (entryCount > MAX_ZIP_ENTRIES) return PRODUCT_SHEET_TOO_BIG;
  if (cdOffset > buffer.length || cdSize > buffer.length || cdOffset + cdSize > buffer.length) {
    return "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv.";
  }

  let offset = cdOffset;
  const end = cdOffset + cdSize;
  let seen = 0;
  let total = 0;
  while (seen < entryCount) {
    if (offset + 46 > end || buffer.readUInt32LE(offset) !== ZIP_CENTRAL) {
      return "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv.";
    }
    const compressed = buffer.readUInt32LE(offset + 20);
    const uncompressed = buffer.readUInt32LE(offset + 24);
    if (compressed === 0xffffffff || uncompressed === 0xffffffff) return PRODUCT_SHEET_TOO_BIG;
    if (uncompressed > MAX_ZIP_ENTRY_UNCOMPRESSED) return PRODUCT_SHEET_TOO_BIG;
    total += uncompressed;
    if (total > MAX_ZIP_TOTAL_UNCOMPRESSED) return PRODUCT_SHEET_TOO_BIG;
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const next = offset + 46 + nameLength + extraLength + commentLength;
    if (next > end) return "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv.";
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
    if (zipNameIsUnsafe(name)) return "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv.";
    seen += 1;
    offset = next;
  }
  return null;
}

function isBombError(error: unknown) {
  return error instanceof Error && /decompression bomb|Refusing to decompress|Refusing to read/i.test(error.message);
}

async function tableFromXlsx(buffer: Buffer): Promise<string[][]> {
  const workbook = new ExcelJS.Workbook();
  // The hardened package still types Buffer as the pre-Node-22 interface.
  await workbook.xlsx.load(buffer as unknown as Parameters<ExcelJS.Xlsx["load"]>[0], XLSX_READ_OPTIONS);
  const sheet = workbook.worksheets[0];
  if (!sheet) return [];
  if (sheet.rowCount > MAX_DATA_ROWS + 1) throw new SheetLimitError(PRODUCT_ROW_LIMIT);
  if (sheet.columnCount > MAX_COLUMNS) throw new SheetLimitError(PRODUCT_COLUMN_LIMIT);
  const table: string[][] = [];
  for (let rowNumber = 1; rowNumber <= sheet.rowCount; rowNumber += 1) {
    const row = sheet.getRow(rowNumber);
    if (row.cellCount > MAX_COLUMNS) throw new SheetLimitError(PRODUCT_COLUMN_LIMIT);
    const cells: string[] = [];
    for (let column = 1; column <= row.cellCount; column += 1) {
      cells.push(cellText(row.getCell(column)));
    }
    table.push(cells);
  }
  return table;
}

export async function buildProductWorkbook(rows: ProductExcelRow[]) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Produk");
  sheet.addRow([...PRODUCT_SHEET_HEADERS]);
  for (const row of rows) {
    sheet.addRow([row.kodeProduk, row.namaProduk, row.satuan, row.hargaDefault, row.keterangan]);
  }
  const out = await workbook.xlsx.writeBuffer();
  return Buffer.from(out);
}

export async function parseProductWorkbook(buffer: Buffer): Promise<{ rows: ProductExcelRow[]; error?: string }> {
  if (buffer.length > MAX_PRODUCT_FILE_BYTES) {
    return { rows: [], error: PRODUCT_FILE_TOO_BIG };
  }
  if (buffer.length >= 4 && buffer.subarray(0, 4).equals(OLE_MAGIC)) {
    return { rows: [], error: "File .xls lama tidak didukung. Simpan sebagai .xlsx atau .csv." };
  }

  const zip = buffer.length >= 2 && buffer[0] === 0x50 && buffer[1] === 0x4b;
  if (zip) {
    const limited = zipLimitMessage(buffer);
    if (limited) return { rows: [], error: limited };
    try {
      return rowsFromTable(await tableFromXlsx(buffer));
    } catch (error) {
      if (error instanceof SheetLimitError) return { rows: [], error: error.message };
      if (isBombError(error)) return { rows: [], error: PRODUCT_SHEET_TOO_BIG };
      return { rows: [], error: "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv." };
    }
  }

  if (buffer.subarray(0, Math.min(buffer.length, 4096)).includes(0)) {
    return { rows: [], error: "File Excel tidak bisa dibaca. Unggah .xlsx atau .csv." };
  }

  try {
    return rowsFromTable(parseCsv(buffer.toString("utf8")));
  } catch (error) {
    if (error instanceof SheetLimitError) return { rows: [], error: error.message };
    throw error;
  }
}
