import { redirect } from "next/navigation";

// Seguridad ahora vive dentro de Mi cuenta.
export default function AdminSecurityPage() {
  redirect("/admin/cuenta");
}
