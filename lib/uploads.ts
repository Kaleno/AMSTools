import { randomBytes } from "crypto";
import { mkdir, realpath, unlink, writeFile } from "fs/promises";
import path from "path";
import { isInsideDirectory, readInsideRoot, resolveMediaPath } from "@/lib/media-path";
import { validateProofBytes, type ProofImage } from "@/lib/proof-photo";
import { PublicError } from "@/lib/public-error";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function uploadsRoot() {
  return UPLOAD_ROOT;
}

const LOGO_EXTS = ["png", "jpg", "webp"] as const;

export async function saveTenantLogo(tenantId: string, file: File) {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) {
    throw new PublicError("Format logo harus PNG, JPG, atau WEBP.");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new PublicError("Ukuran logo maksimal 2MB.");
  }

  const dir = path.join(UPLOAD_ROOT, "logos");
  await mkdir(dir, { recursive: true });
  const relative = `logos/${tenantId}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_ROOT, relative), buffer);

  await Promise.all(
    LOGO_EXTS.filter((other) => other !== ext).map((other) =>
      unlink(path.join(dir, `${tenantId}.${other}`)).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error;
      }),
    ),
  );

  return relative;
}

const TENANT_ID = /^[A-Za-z0-9]+$/;

export type SavedProof = {
  path: string;
  mime: ProofImage["mime"];
  size: number;
};

export async function saveProofPhoto(tenantId: string, file: File): Promise<SavedProof> {
  if (!TENANT_ID.test(tenantId)) {
    throw new PublicError("Foto tidak bisa disimpan.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validated = validateProofBytes(bytes, file.size);
  if (!validated.ok) throw new PublicError(validated.error);

  const relative = `proofs/${tenantId}/${randomBytes(16).toString("hex")}.${validated.image.ext}`;
  const resolved = resolveMediaPath(relative.split("/"), UPLOAD_ROOT);
  if (!resolved.ok || resolved.area !== "proofs" || resolved.tenantId !== tenantId) {
    throw new PublicError("Foto tidak bisa disimpan.");
  }

  await mkdir(path.dirname(resolved.absolute), { recursive: true });
  try {
    await writeFile(resolved.absolute, bytes, { flag: "wx" });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "EEXIST") {
      await unlink(resolved.absolute).catch(() => undefined);
    }
    throw error;
  }

  return { path: resolved.relative, mime: validated.image.mime, size: bytes.byteLength };
}

export async function deleteProofFile(relativePath: string) {
  const resolved = resolveMediaPath(relativePath.split("/"), UPLOAD_ROOT);
  if (!resolved.ok || resolved.area !== "proofs") {
    throw new Error("INVALID_PATH");
  }
  try {
    const realRoot = await realpath(UPLOAD_ROOT);
    const realFile = await realpath(resolved.absolute);
    if (!isInsideDirectory(realRoot, realFile)) {
      throw new Error("INVALID_PATH");
    }
    await unlink(realFile);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
}

export async function readUpload(relativePath: string) {
  const resolved = resolveMediaPath(relativePath.split("/"), UPLOAD_ROOT);
  if (!resolved.ok) {
    throw new Error("INVALID_PATH");
  }
  return readInsideRoot(UPLOAD_ROOT, resolved.absolute);
}
