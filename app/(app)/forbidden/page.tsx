import { StatusScreen } from "@/components/status-screen";

export default function ForbiddenPage() {
  return (
    <StatusScreen
      code="403"
      title="Akses ditolak"
      description="Akun ini tidak punya izin untuk membuka halaman tersebut."
    />
  );
}
