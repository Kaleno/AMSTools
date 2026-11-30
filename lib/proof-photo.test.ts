import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  PROOF_COUNT_ERROR,
  PROOF_EMPTY_ERROR,
  PROOF_FORMAT_ERROR,
  PROOF_HEIC_ERROR,
  PROOF_JPEG_QUALITY,
  PROOF_MAX_BYTES,
  PROOF_MAX_EDGE,
  PROOF_MAX_PHOTOS,
  PROOF_SIZE_ERROR,
  proofContentDisposition,
  proofCountError,
  proofMediaUrl,
  proofSizeError,
  validateProofBytes,
} from "./proof-photo";

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]);
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const webp = Uint8Array.from([
  0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);
const heic = Uint8Array.from([
  0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63, 0x00, 0x00, 0x00, 0x00,
]);

describe("proof photo magic bytes", () => {
  it("accepts jpeg, png, and webp from the file header", () => {
    assert.deepEqual(validateProofBytes(jpeg), { ok: true, image: { mime: "image/jpeg", ext: "jpg" } });
    assert.deepEqual(validateProofBytes(png), { ok: true, image: { mime: "image/png", ext: "png" } });
    assert.deepEqual(validateProofBytes(webp), { ok: true, image: { mime: "image/webp", ext: "webp" } });
  });

  it("rejects a renamed text file and other non-images", () => {
    const text = validateProofBytes(Uint8Array.from(Buffer.from("this is not a photo")));
    assert.deepEqual(text, { ok: false, error: PROOF_FORMAT_ERROR });
    const gif = validateProofBytes(Uint8Array.from(Buffer.from("GIF89a")));
    assert.deepEqual(gif, { ok: false, error: PROOF_FORMAT_ERROR });
    const riff = validateProofBytes(Uint8Array.from(Buffer.from("RIFF\0\0\0\0WAVE")));
    assert.equal(riff.ok, false);
  });

  it("rejects HEIC with a message that names the format", () => {
    const result = validateProofBytes(heic);
    assert.deepEqual(result, { ok: false, error: PROOF_HEIC_ERROR });
    assert.match(PROOF_HEIC_ERROR, /HEIC/);
  });
});

describe("proof photo size", () => {
  it("rejects an empty file and anything over 10MB, including a lying declared size", () => {
    assert.equal(proofSizeError(0), PROOF_EMPTY_ERROR);
    assert.equal(proofSizeError(PROOF_MAX_BYTES), null);
    assert.equal(proofSizeError(PROOF_MAX_BYTES + 1), PROOF_SIZE_ERROR);
    assert.equal(proofSizeError(jpeg.byteLength, PROOF_MAX_BYTES + 1), PROOF_SIZE_ERROR);
    assert.equal(proofSizeError(PROOF_MAX_BYTES + 1, jpeg.byteLength), PROOF_SIZE_ERROR);
    assert.deepEqual(validateProofBytes(jpeg, PROOF_MAX_BYTES + 1), { ok: false, error: PROOF_SIZE_ERROR });
    assert.deepEqual(validateProofBytes(new Uint8Array()), { ok: false, error: PROOF_EMPTY_ERROR });
  });
});

describe("proof photo count", () => {
  it("allows fewer than 5 and blocks the sixth", () => {
    assert.equal(PROOF_MAX_PHOTOS, 5);
    for (const count of [0, 1, 4]) {
      assert.equal(proofCountError(count), null);
    }
    assert.equal(proofCountError(5), PROOF_COUNT_ERROR);
    assert.equal(proofCountError(6), PROOF_COUNT_ERROR);
    assert.equal(proofCountError(-1), PROOF_COUNT_ERROR);
    assert.equal(proofCountError(4.2), PROOF_COUNT_ERROR);
  });
});

describe("proof photo download name", () => {
  it("keeps the attachment name inside a fixed filename", () => {
    assert.equal(proofContentDisposition("png"), 'attachment; filename="bukti-terima.png"');
    assert.equal(proofContentDisposition("jpeg"), 'attachment; filename="bukti-terima.jpg"');
    assert.equal(proofContentDisposition("jpg\r\nX-Evil: 1"), 'attachment; filename="bukti-terima.jpg"');
    assert.equal(proofContentDisposition("../webp"), 'attachment; filename="bukti-terima.webp"');
    assert.equal(proofContentDisposition("exe"), 'attachment; filename="bukti-terima.jpg"');
  });

  it("builds a tenant media url without putting the query in the path", () => {
    assert.equal(proofMediaUrl("proofs/tenant/abc.jpg", { download: true }), "/api/media/proofs/tenant/abc.jpg?download=1");
    assert.equal(proofMediaUrl("proofs/tenant/a b.jpg", { version: 3 }), "/api/media/proofs/tenant/a%20b.jpg?v=3");
  });
});

describe("proof compression settings", () => {
  it("targets a 1600px jpeg around quality 0.8 and a body limit that can carry 10MB", () => {
    assert.equal(PROOF_MAX_EDGE, 1600);
    assert.equal(PROOF_JPEG_QUALITY, 0.8);
    const config = readFileSync(new URL("../next.config.mjs", import.meta.url), "utf8");
    assert.match(config, /bodySizeLimit:\s*"12mb"/);
  });
});
