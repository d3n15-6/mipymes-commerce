import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";

const roleLabel: Record<string, string> = { buyer: "Comprador", seller: "Vendedor", driver: "Repartidor", admin: "Administrador", user: "Cuenta sin perfil" };

export default function Profile() {
  const { user, loading } = useAuth();
  if (loading) return <PageLayout title="Mi perfil"><p>Cargando...</p></PageLayout>;
  if (!user) return <PageLayout title="Mi perfil"><p>Inicia sesión para ver tu perfil.</p><Button onClick={() => startLogin()}>Iniciar sesión</Button></PageLayout>;
  const action = (href: string, label: string) => <Link href={href}><a><Button variant="outline">{label}</Button></a></Link>;
  return (
    <PageLayout title="Mi perfil">
      <div className="space-y-1 rounded-lg border p-5">
        <p className="text-lg font-semibold text-slate-900">{user.name || "Sin nombre"}</p>
        {user.email && <p>{user.email}</p>}
        <p className="text-sm text-slate-500">Tipo de cuenta: {roleLabel[user.role] ?? user.role}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {user.role === "buyer" && action("/orders", "Mis órdenes")}
        {user.role === "seller" && action("/seller-dashboard", "Panel de vendedor")}
        {user.role === "driver" && action("/driver-portal", "Mis entregas")}
        {user.role === "admin" && action("/admin", "Administración")}
        {user.role === "user" && action("/register", "Completar mi perfil")}
      </div>
    </PageLayout>
  );
}
