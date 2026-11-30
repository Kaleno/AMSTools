import { NextResponse } from "next/server";
import { getCurrentUser, hasPermission } from "@/lib/current-user";
import { resolveMediaPath } from "@/lib/media-path";
import { prisma } from "@/lib/prisma";
import { proofContentDisposition } from "@/lib/proof-photo";
import { actionErrorMessage } from "@/lib/public-error";
import { readUpload, uploadsRoot } from "@/lib/uploads";

const TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Anda belum masuk." }, { status: 401 });
  }
  if (current.user.mustChangePassword) {
    return NextResponse.json({ error: "Ganti password terlebih dahulu." }, { status: 403 });
  }
  const session = current.session;

  const { path: segments } = await params;
  const resolved = resolveMediaPath(segments ?? [], uploadsRoot(), new URL(request.url).pathname);
  if (!resolved.ok) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }
  if (session.role !== "SUPER_ADMIN" && session.tenantId !== resolved.tenantId) {
    return NextResponse.json({ error: "Anda tidak punya izin untuk membuka berkas ini." }, { status: 403 });
  }
  if (resolved.area === "proofs" && session.role !== "SUPER_ADMIN" && !hasPermission(current, "canManageSuratJalan")) {
    return NextResponse.json({ error: "Anda tidak punya izin untuk membuka berkas ini." }, { status: 403 });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";
  if (resolved.area === "proofs") {
    const photo = await prisma.suratJalanPhoto.findFirst({
      where: {
        path: resolved.relative,
        ...(session.role === "SUPER_ADMIN" ? {} : { tenantId: current.tenant?.id ?? "" }),
      },
      select: { id: true },
    });
    if (!photo) {
      return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
    }
  }

  try {
    const file = await readUpload(resolved.relative);
    const headers: Record<string, string> = {
      "Content-Type": TYPES[resolved.extension] ?? "application/octet-stream",
      "Cache-Control": download ? "private, no-store" : "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    };
    if (download) {
      headers["Content-Disposition"] = proofContentDisposition(resolved.extension);
    }
    return new NextResponse(new Uint8Array(file), { headers });
  } catch (error) {
    actionErrorMessage(error, "media.read", "Berkas tidak ditemukan.");
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }
}
