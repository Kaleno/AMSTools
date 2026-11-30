import {
  PROOF_FORMAT_ERROR,
  PROOF_HEIC_ERROR,
  PROOF_JPEG_QUALITY,
  PROOF_MAX_EDGE,
  validateProofBytes,
} from "@/lib/proof-photo";

const HEIC_NAME = /\.(heic|heif)$/i;

export async function compressProofFile(file: File): Promise<File> {
  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const sniffed = validateProofBytes(head, file.size);
  if (!sniffed.ok) {
    const type = file.type.toLowerCase();
    if (
      sniffed.error === PROOF_FORMAT_ERROR &&
      (type === "image/heic" || type === "image/heif" || HEIC_NAME.test(file.name))
    ) {
      throw new Error(PROOF_HEIC_ERROR);
    }
    throw new Error(sniffed.error);
  }

  if (typeof document === "undefined" || typeof DataTransfer === "undefined") {
    throw new Error("Browser ini tidak bisa menyiapkan foto.");
  }

  const source = await loadImage(file);
  try {
    const width = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
    const height = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
    if (!width || !height) throw new Error(PROOF_FORMAT_ERROR);

    const scale = Math.min(1, PROOF_MAX_EDGE / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error(PROOF_FORMAT_ERROR);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.drawImage(source, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", PROOF_JPEG_QUALITY);
    });
    if (!blob) throw new Error(PROOF_FORMAT_ERROR);
    const stored = validateProofBytes(new Uint8Array(await blob.arrayBuffer()));
    if (!stored.ok) throw new Error(stored.error);

    const base = file.name.replace(/\.[^.]+$/, "").replace(/[^\w.-]+/g, "_") || "bukti";
    return new File([blob], `${base}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
  } finally {
    if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) source.close();
  }
}

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Some browsers reject the file before the element loader does.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(PROOF_FORMAT_ERROR));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
