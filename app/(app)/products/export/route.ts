import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/current-user";
import { productListWhere, searchParam } from "@/lib/list-search";
import { buildProductWorkbook } from "@/lib/product-excel";
import { routeFailure } from "@/lib/public-error";

export async function GET(request: Request) {
  try {
    return await exportProducts(request);
  } catch (error) {
    const failure = routeFailure(error, "product.export", "Gagal menyiapkan file. Coba lagi.");
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}

async function exportProducts(request: Request) {
  const current = await requirePermission("canManageMasterData");
  const q = searchParam(new URL(request.url).searchParams.get("q"));
  const products = await prisma.product.findMany({
    where: productListWhere(current.tenant.id, q),
    orderBy: [{ kodeProduk: "asc" }, { namaProduk: "asc" }],
  });

  const buffer = await buildProductWorkbook(
    products.map((product) => ({
      kodeProduk: product.kodeProduk ?? "",
      namaProduk: product.namaProduk,
      satuan: product.satuan,
      hargaDefault: Math.round(product.hargaDefault),
      keterangan: product.keterangan ?? "",
    })),
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="produk.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
