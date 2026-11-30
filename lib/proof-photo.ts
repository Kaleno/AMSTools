export const PROOF_MAX_PHOTOS = 5;
export const PROOF_MAX_BYTES = 10 * 1024 * 1024;
export const PROOF_MAX_EDGE = 1600;
export const PROOF_JPEG_QUALITY = 0.8;

export const PROOF_FORMAT_ERROR = "Format foto harus PNG, JPG, atau WEBP.";
export const PROOF_HEIC_ERROR = "Foto HEIC tidak didukung. Simpan sebagai JPG, PNG, atau WEBP lalu unggah lagi.";
export const PROOF_SIZE_ERROR = "Ukuran foto maksimal 10MB.";
export const PROOF_EMPTY_ERROR = "Pilih foto bukti terima.";
export const PROOF_COUNT_ERROR = "Maksimal 5 foto bukti untuk satu surat jalan.";

const HEIC_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "heif", "mif1", "msf1"]);

export type ProofImage = {
  mime: "image/jpeg" | "image/png" | "image/webp";
  ext: "jpg" | "png" | "webp";
};

export type ProofValidation = { ok: true; image: ProofImage } | { ok: false; error: string };

export function proofCountError(existingCount: number): string | null {
  if (!Number.isInteger(existingCount) || existingCount < 0 || existingCount >= PROOF_MAX_PHOTOS) {
    return PROOF_COUNT_ERROR;
  }
  return null;
}

/** Actual byte length is the cap. A declared size above the cap is rejected too. */
export function proofSizeError(actualBytes: number, declaredBytes = actualBytes): string | null {
  if (!Number.isFinite(actualBytes) || !Number.isFinite(declaredBytes)) return PROOF_SIZE_ERROR;
  if (actualBytes < 0 || declaredBytes < 0) return PROOF_SIZE_ERROR;
  if (actualBytes === 0 || declaredBytes === 0) return PROOF_EMPTY_ERROR;
  if (actualBytes > PROOF_MAX_BYTES || declaredBytes > PROOF_MAX_BYTES) return PROOF_SIZE_ERROR;
  return null;
}

export function validateProofBytes(bytes: Uint8Array, declaredSize = bytes.byteLength): ProofValidation {
  const sizeError = proofSizeError(bytes.byteLength, declaredSize);
  if (sizeError) return { ok: false, error: sizeError };
  if (isHeic(bytes)) return { ok: false, error: PROOF_HEIC_ERROR };
  if (isJpeg(bytes)) return { ok: true, image: { mime: "image/jpeg", ext: "jpg" } };
  if (isPng(bytes)) return { ok: true, image: { mime: "image/png", ext: "png" } };
  if (isWebp(bytes)) return { ok: true, image: { mime: "image/webp", ext: "webp" } };
  return { ok: false, error: PROOF_FORMAT_ERROR };
}

export function proofContentDisposition(extension: string) {
  const cleaned = extension.toLowerCase().replace(/[^a-z0-9]/g, "");
  const ext = cleaned === "png" || cleaned === "webp" || cleaned === "jpg" || cleaned === "jpeg" ? (cleaned === "jpeg" ? "jpg" : cleaned) : "jpg";
  return `attachment; filename="bukti-terima.${ext}"`;
}

export function proofMediaUrl(relativePath: string, options?: { download?: boolean; version?: number }) {
  const encoded = relativePath
    .split("/")
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const params = new URLSearchParams();
  if (options?.download) params.set("download", "1");
  if (options?.version != null) params.set("v", String(options.version));
  const query = params.toString();
  return `/api/media/${encoded}${query ? `?${query}` : ""}`;
}

function isJpeg(bytes: Uint8Array) {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function isPng(bytes: Uint8Array) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return bytes.length >= signature.length && signature.every((value, index) => bytes[index] === value);
}

function isWebp(bytes: Uint8Array) {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

function isHeic(bytes: Uint8Array) {
  if (bytes.length < 12) return false;
  if (bytes[4] !== 0x66 || bytes[5] !== 0x74 || bytes[6] !== 0x79 || bytes[7] !== 0x70) return false;
  const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase();
  return HEIC_BRANDS.has(brand);
}
