import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, CheckCircle2, ClipboardList, Heart, Loader2, Save, ShoppingBag, UserRound } from "lucide-react";
import { toast } from "sonner";

const roleLabel: Record<string, string> = { buyer: "Comprador", seller: "Vendedor", driver: "Repartidor", admin: "Administrador", user: "Cuenta sin perfil" };

type BuyerForm = {
  phone: string;
  address: string;
  city: string;
  country: string;
  gender: "male" | "female" | "non_binary" | "prefer_not_to_say" | "";
};

const emptyForm: BuyerForm = { phone: "", address: "", city: "", country: "", gender: "" };

export default function Profile() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const [form, setForm] = useState<BuyerForm>(emptyForm);

  const isBuyer = user?.role === "buyer";
  const profileQuery = trpc.auth.getBuyerProfile.useQuery(undefined, { enabled: isBuyer });
  const updateProfile = trpc.auth.updateBuyerProfile.useMutation({
    onSuccess: async () => {
      await utils.auth.getBuyerProfile.invalidate();
      toast.success("Datos personales actualizados");
    },
    onError: (error) => toast.error(error.message || "No se pudieron guardar los datos"),
  });

  useEffect(() => {
    if (profileQuery.data) {
      setForm({
        phone: profileQuery.data.phone ?? "",
        address: profileQuery.data.address ?? "",
        city: profileQuery.data.city ?? "",
        country: profileQuery.data.country ?? "",
        gender: (profileQuery.data.gender as BuyerForm["gender"]) ?? "",
      });
    }
  }, [profileQuery.data]);

  const updateField = <K extends keyof BuyerForm>(field: K, value: BuyerForm[K]) => setForm(current => ({ ...current, [field]: value }));

  if (loading) return <PageLayout title="Mi perfil"><p>Cargando tu cuenta...</p></PageLayout>;
  if (!user) return <PageLayout title="Mi perfil"><p>Inicia sesión para ver y administrar tu perfil.</p><Button onClick={() => startLogin()}>Iniciar sesión</Button></PageLayout>;

  return (
    <PageLayout title="Mi cuenta" subtitle="Administra tus datos personales y accede rápidamente a tus compras.">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><UserRound className="h-5 w-5 text-blue-700" /> Información de la cuenta</CardTitle>
              <CardDescription>Estos datos básicos provienen de tu sesión y no se editan desde el marketplace.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Nombre</p><p className="mt-1 font-medium text-slate-900">{user.name || "Sin nombre"}</p></div>
              <div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Correo electrónico</p><p className="mt-1 break-all font-medium text-slate-900">{user.email || "No disponible"}</p></div>
              <div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Tipo de cuenta</p><p className="mt-1 font-medium text-slate-900">{roleLabel[user.role] ?? user.role}</p></div>
            </CardContent>
          </Card>

          {isBuyer ? <Card>
            <CardHeader>
              <CardTitle>Datos personales</CardTitle>
              <CardDescription>Usaremos esta información para facilitar tus compras y entregas.</CardDescription>
            </CardHeader>
            <CardContent>
              {profileQuery.isLoading ? <div className="flex items-center gap-2 py-8 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Cargando tus datos...</div> : profileQuery.isError ? <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"><div className="flex items-center gap-2 font-medium"><AlertCircle className="h-4 w-4" />No se pudo cargar el perfil comprador.</div><p className="mt-1">Intenta actualizar la página antes de volver a guardar.</p></div> : <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); updateProfile.mutate({ phone: form.phone.trim() || undefined, address: form.address.trim() || undefined, city: form.city.trim() || undefined, country: form.country.trim() || undefined, gender: form.gender || undefined }); }}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2"><Label htmlFor="profile-phone">Teléfono</Label><Input id="profile-phone" value={form.phone} onChange={event => updateField("phone", event.target.value)} placeholder="Ej. +595 981 123456" maxLength={20} /></div>
                  <div className="space-y-2"><Label htmlFor="profile-country">País</Label><Input id="profile-country" value={form.country} onChange={event => updateField("country", event.target.value)} placeholder="Paraguay" maxLength={100} /></div>
                  <div className="space-y-2"><Label htmlFor="profile-city">Ciudad</Label><Input id="profile-city" value={form.city} onChange={event => updateField("city", event.target.value)} placeholder="Asunción" maxLength={100} /></div>
                  <div className="space-y-2"><Label htmlFor="profile-gender">Género <span className="font-normal text-slate-500">(opcional)</span></Label><select id="profile-gender" value={form.gender} onChange={event => updateField("gender", event.target.value as BuyerForm["gender"])} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"><option value="">Prefiero no indicarlo</option><option value="female">Mujer</option><option value="male">Hombre</option><option value="non_binary">No binario</option><option value="prefer_not_to_say">Prefiero no decirlo</option></select></div>
                </div>
                <div className="space-y-2"><Label htmlFor="profile-address">Dirección de entrega</Label><Textarea id="profile-address" value={form.address} onChange={event => updateField("address", event.target.value)} placeholder="Calle, número, barrio y referencias" maxLength={500} rows={3} /><p className="text-xs text-slate-500">Puedes modificarla durante el checkout cuando una compra necesite otra dirección.</p></div>
                <div className="flex flex-wrap items-center gap-3 border-t pt-5"><Button type="submit" disabled={updateProfile.isPending || profileQuery.isLoading}><Save className="mr-2 h-4 w-4" />{updateProfile.isPending ? "Guardando..." : "Guardar cambios"}</Button>{updateProfile.isSuccess && <span className="flex items-center gap-1 text-sm text-green-700"><CheckCircle2 className="h-4 w-4" />Cambios guardados</span>}</div>
              </form>}
            </CardContent>
          </Card> : <Card><CardContent className="p-6"><p className="text-sm text-slate-600">Esta cuenta tiene el rol <strong>{roleLabel[user.role] ?? user.role}</strong>. Las opciones de datos personales del comprador solo están disponibles para cuentas con perfil de comprador.</p></CardContent></Card>}
        </div>

        <aside className="space-y-4">
          <Card><CardHeader><CardTitle className="text-base">Accesos rápidos</CardTitle></CardHeader><CardContent className="grid gap-2"><QuickLink href="/orders" icon={<ClipboardList className="h-4 w-4" />} label="Historial de compras" />{isBuyer && <><QuickLink href="/notifications" icon={<CheckCircle2 className="h-4 w-4" />} label="Notificaciones" /><QuickLink href="/wishlist" icon={<Heart className="h-4 w-4" />} label="Mis favoritos" /><QuickLink href="/catalog" icon={<ShoppingBag className="h-4 w-4" />} label="Explorar catálogo" /></>}</CardContent></Card>
        </aside>
      </div>
    </PageLayout>
  );
}

function QuickLink({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return <Link href={href} className="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">{icon}{label}</Link>;
}
