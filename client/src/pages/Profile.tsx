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
import { AlertCircle, ArrowRight, Bell, Check, CheckCircle2, ClipboardList, Clock3, Heart, Loader2, Package, Save, Settings2, ShoppingBag, Star, UserRound, XCircle } from "lucide-react";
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
  const ordersQuery = trpc.orders.getByBuyer.useQuery(undefined, { enabled: isBuyer });
  const notificationsQuery = trpc.notifications.list.useQuery(undefined, { enabled: isBuyer });
  const reviewsQuery = trpc.reviews.mine.useQuery(undefined, { enabled: isBuyer });
  const reviewCandidatesQuery = trpc.reviews.candidates.useQuery(undefined, { enabled: isBuyer });
  const wishlistQuery = trpc.wishlist.getItems.useQuery(undefined, { enabled: isBuyer });
  const markNotificationRead = trpc.notifications.markRead.useMutation({ onSuccess: () => { utils.notifications.list.invalidate(); utils.notifications.unreadCount.invalidate(); } });
  const markAllNotificationsRead = trpc.notifications.markAllRead.useMutation({ onSuccess: () => { utils.notifications.list.invalidate(); utils.notifications.unreadCount.invalidate(); } });
  const createReview = trpc.reviews.create.useMutation({ onSuccess: () => { utils.reviews.mine.invalidate(); utils.reviews.candidates.invalidate(); toast.success("Reseña publicada"); }, onError: error => toast.error(error.message) });
  const removeWishlistItem = trpc.wishlist.removeItem.useMutation({ onSuccess: () => { utils.wishlist.getItems.invalidate(); toast.success("Producto quitado de favoritos"); }, onError: error => toast.error(error.message) });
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

          {isBuyer && <RecentOrders orders={ordersQuery.data ?? []} isLoading={ordersQuery.isLoading} isError={ordersQuery.isError} />}

          {isBuyer && <RecentNotifications notifications={notificationsQuery.data ?? []} isLoading={notificationsQuery.isLoading} isError={notificationsQuery.isError} onMarkRead={(notificationId) => markNotificationRead.mutate({ notificationId })} onMarkAllRead={() => markAllNotificationsRead.mutate()} isMarkingRead={markNotificationRead.isPending || markAllNotificationsRead.isPending} />}

          {isBuyer && <BuyerReviews reviews={reviewsQuery.data ?? []} candidates={reviewCandidatesQuery.data ?? []} isLoading={reviewsQuery.isLoading || reviewCandidatesQuery.isLoading} isError={reviewsQuery.isError || reviewCandidatesQuery.isError} onCreate={(input) => createReview.mutate(input)} isCreating={createReview.isPending} />}

          {isBuyer && <BuyerWishlist items={wishlistQuery.data ?? []} isLoading={wishlistQuery.isLoading} isError={wishlistQuery.isError} onRemove={(productId) => removeWishlistItem.mutate({ productId })} isRemoving={removeWishlistItem.isPending} />}

          {isBuyer ? <Card id="datos-personales">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings2 className="h-5 w-5 text-blue-700" /> Configuración de datos personales</CardTitle>
              <CardDescription>Actualiza la información que usaremos para facilitar tus compras y entregas.</CardDescription>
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
          <Card><CardHeader><CardTitle className="text-base">Accesos rápidos</CardTitle></CardHeader><CardContent className="grid gap-2"><QuickLink href="/orders" icon={<ClipboardList className="h-4 w-4" />} label="Historial de compras" />{isBuyer && <><QuickLink href="/profile#datos-personales" icon={<Settings2 className="h-4 w-4" />} label="Configuración personal" /><QuickLink href="/notifications" icon={<CheckCircle2 className="h-4 w-4" />} label="Notificaciones" /><QuickLink href="/wishlist" icon={<Heart className="h-4 w-4" />} label="Mis favoritos" /><QuickLink href="/catalog" icon={<ShoppingBag className="h-4 w-4" />} label="Explorar catálogo" /></>}</CardContent></Card>
        </aside>
      </div>
    </PageLayout>
  );
}

function QuickLink({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return <Link href={href} className="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">{icon}{label}</Link>;
}

function RecentOrders({ orders, isLoading, isError }: { orders: any[]; isLoading: boolean; isError: boolean }) {
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);
  return <Card>
    <CardHeader className="flex-row items-center justify-between space-y-0">
      <div><CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-blue-700" /> Compras recientes</CardTitle><CardDescription>Consulta rápidamente tus últimos pedidos.</CardDescription></div>
      <Link href="/orders" className="hidden items-center gap-1 text-sm font-medium text-blue-700 hover:underline sm:flex">Ver historial completo <ArrowRight className="h-4 w-4" /></Link>
    </CardHeader>
    <CardContent>
      {isLoading ? <div className="flex items-center gap-2 py-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Cargando compras...</div> : isError ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">No se pudo cargar el historial de compras.</div> : recentOrders.length === 0 ? <div className="py-6 text-center"><Package className="mx-auto mb-2 h-8 w-8 text-slate-300" /><p className="text-sm text-slate-600">Todavía no tienes compras.</p><Link href="/catalog" className="mt-3 inline-block text-sm font-medium text-blue-700 hover:underline">Explorar catálogo</Link></div> : <div className="divide-y">{recentOrders.map(order => <RecentOrderRow key={order.id} order={order} />)}</div>}
      {!isLoading && !isError && recentOrders.length > 0 && <Link href="/orders" className="mt-4 flex items-center justify-center gap-1 text-sm font-medium text-blue-700 hover:underline sm:hidden">Ver historial completo <ArrowRight className="h-4 w-4" /></Link>}
    </CardContent>
  </Card>;
}

function RecentOrderRow({ order }: { order: any }) {
  const status = order.status || "pending";
  const statusConfig: Record<string, { label: string; className: string; icon: ReactNode }> = {
    pending: { label: "Pendiente", className: "bg-amber-50 text-amber-700", icon: <Clock3 className="h-3.5 w-3.5" /> },
    confirmed: { label: "Confirmada", className: "bg-blue-50 text-blue-700", icon: <Package className="h-3.5 w-3.5" /> },
    preparing: { label: "Preparando", className: "bg-indigo-50 text-indigo-700", icon: <Package className="h-3.5 w-3.5" /> },
    shipped: { label: "En camino", className: "bg-purple-50 text-purple-700", icon: <Package className="h-3.5 w-3.5" /> },
    delivered: { label: "Entregada", className: "bg-green-50 text-green-700", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    completed: { label: "Completada", className: "bg-green-50 text-green-700", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    cancelled: { label: "Cancelada", className: "bg-red-50 text-red-700", icon: <XCircle className="h-3.5 w-3.5" /> },
    refunded: { label: "Reembolsada", className: "bg-slate-100 text-slate-700", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  };
  const config = statusConfig[status] ?? { label: status, className: "bg-slate-100 text-slate-700", icon: <Package className="h-3.5 w-3.5" /> };
  return <div className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"><div className="min-w-0"><Link href={`/orders/${order.id}`} className="font-semibold text-slate-900 hover:text-blue-700 hover:underline">Orden #{order.id}</Link><p className="mt-1 text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString("es-PY", { day: "2-digit", month: "short", year: "numeric" })}</p></div><div className="flex items-center gap-3"><span className="font-semibold text-slate-900">₲ {Number(order.totalAmount || 0).toLocaleString("es-PY")}</span><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}>{config.icon}{config.label}</span><Link href={`/orders/${order.id}`} className="text-slate-400 hover:text-blue-700" aria-label={`Ver detalle de la orden ${order.id}`}><ArrowRight className="h-4 w-4" /></Link></div></div>;
}

function RecentNotifications({ notifications, isLoading, isError, onMarkRead, onMarkAllRead, isMarkingRead }: { notifications: any[]; isLoading: boolean; isError: boolean; onMarkRead: (notificationId: number) => void; onMarkAllRead: () => void; isMarkingRead: boolean }) {
  const recentNotifications = notifications.slice(0, 3);
  const unreadCount = notifications.filter(notification => !notification.readAt).length;
  return <Card>
    <CardHeader className="flex-row items-center justify-between space-y-0">
      <div><CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-blue-700" /> Notificaciones {unreadCount > 0 && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">{unreadCount} nuevas</span>}</CardTitle><CardDescription>Actualizaciones sobre tus compras y entregas.</CardDescription></div>
      <div className="flex items-center gap-3"><Link href="/notifications" className="hidden text-sm font-medium text-blue-700 hover:underline sm:block">Ver todas</Link>{unreadCount > 0 && <Button variant="ghost" size="sm" onClick={onMarkAllRead} disabled={isMarkingRead}><Check className="mr-1 h-4 w-4" />Leer todas</Button>}</div>
    </CardHeader>
    <CardContent>
      {isLoading ? <div className="flex items-center gap-2 py-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Cargando notificaciones...</div> : isError ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">No se pudieron cargar tus notificaciones.</div> : recentNotifications.length === 0 ? <div className="py-6 text-center"><Bell className="mx-auto mb-2 h-8 w-8 text-slate-300" /><p className="text-sm text-slate-600">No tienes notificaciones todavía.</p></div> : <div className="divide-y">{recentNotifications.map(notification => <div key={notification.id} className={`flex items-start gap-3 py-4 first:pt-0 last:pb-0 ${notification.readAt ? "opacity-65" : ""}`}><div className={`mt-0.5 rounded-full p-2 ${notification.readAt ? "bg-slate-100 text-slate-500" : "bg-blue-100 text-blue-700"}`}><Bell className="h-4 w-4" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium text-slate-900">{notification.title}</p>{!notification.readAt && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Nueva</span>}</div><p className="mt-1 text-sm text-slate-600">{notification.message}</p><p className="mt-1 text-xs text-slate-400">{new Date(notification.createdAt).toLocaleString("es-PY")}</p></div>{!notification.readAt && <Button size="sm" variant="ghost" onClick={() => onMarkRead(notification.id)} disabled={isMarkingRead}>Leer</Button>}</div>)}</div>}
      {!isLoading && !isError && recentNotifications.length > 0 && <Link href="/notifications" className="mt-4 flex items-center justify-center text-sm font-medium text-blue-700 hover:underline sm:hidden">Ver todas las notificaciones</Link>}
    </CardContent>
  </Card>;
}

function BuyerReviews({ reviews, candidates, isLoading, isError, onCreate, isCreating }: { reviews: any[]; candidates: any[]; isLoading: boolean; isError: boolean; onCreate: (input: { productId: number; rating: number; comment: string }) => void; isCreating: boolean }) {
  const [drafts, setDrafts] = useState<Record<number, { rating: number; comment: string }>>({});
  const updateDraft = (productId: number, field: "rating" | "comment", value: string | number) => setDrafts(current => ({ ...current, [productId]: { rating: current[productId]?.rating ?? 5, comment: current[productId]?.comment ?? "", [field]: value } }));
  return <Card>
    <CardHeader><CardTitle className="flex items-center gap-2"><Star className="h-5 w-5 text-yellow-500" /> Mis reseñas</CardTitle><CardDescription>Comparte tu experiencia sobre productos de pedidos entregados.</CardDescription></CardHeader>
    <CardContent>
      {isLoading ? <div className="flex items-center gap-2 py-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Cargando reseñas...</div> : isError ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">No se pudieron cargar tus reseñas.</div> : <div className="space-y-5">
        {candidates.length > 0 && <div><p className="mb-3 text-sm font-semibold text-slate-900">Productos pendientes de reseña</p><div className="space-y-4">{candidates.map(candidate => { const draft = drafts[candidate.productId] ?? { rating: 5, comment: "" }; return <div key={candidate.productId} className="rounded-lg border p-4"><p className="font-medium text-slate-900">{candidate.productName || "Producto"}</p><div className="mt-3 grid gap-3 sm:grid-cols-[150px_1fr_auto]"><select value={draft.rating} onChange={event => updateDraft(candidate.productId, "rating", Number(event.target.value))} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value={5}>5 estrellas</option><option value={4}>4 estrellas</option><option value={3}>3 estrellas</option><option value={2}>2 estrellas</option><option value={1}>1 estrella</option></select><Input value={draft.comment} onChange={event => updateDraft(candidate.productId, "comment", event.target.value)} placeholder="Escribe una opinión breve" maxLength={1000} /><Button disabled={isCreating || draft.comment.trim().length < 3} onClick={() => onCreate({ productId: candidate.productId, rating: draft.rating, comment: draft.comment.trim() })}>Publicar</Button></div></div>; })}</div></div>}
        {reviews.length > 0 ? <div><p className="mb-3 text-sm font-semibold text-slate-900">Reseñas publicadas</p><div className="divide-y">{reviews.map(review => <div key={review.id} className="flex items-start justify-between gap-4 py-3 first:pt-0"><div><p className="font-medium text-slate-900">{review.productName || "Producto"}</p><p className="mt-1 text-sm text-slate-600">{review.comment}</p><p className="mt-1 text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString("es-PY")}</p></div><div className="flex shrink-0 items-center gap-1 text-yellow-500" aria-label={`${review.rating} de 5 estrellas`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} className={`h-4 w-4 ${index < review.rating ? "fill-current" : "text-slate-300"}`} />)}</div></div>)}</div></div> : candidates.length === 0 && <div className="py-4 text-center text-sm text-slate-600">Todavía no tienes reseñas ni productos pendientes de valorar.</div>}
      </div>}
    </CardContent>
  </Card>;
}

function BuyerWishlist({ items, isLoading, isError, onRemove, isRemoving }: { items: any[]; isLoading: boolean; isError: boolean; onRemove: (productId: number) => void; isRemoving: boolean }) {
  const recentItems = items.slice(0, 3);
  return <Card>
    <CardHeader className="flex-row items-center justify-between space-y-0">
      <div><CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5 text-rose-500" /> Mis favoritos</CardTitle><CardDescription>Productos guardados para volver a comprarlos después.</CardDescription></div>
      <Link href="/wishlist" className="text-sm font-medium text-blue-700 hover:underline">Ver todos</Link>
    </CardHeader>
    <CardContent>
      {isLoading ? <div className="flex items-center gap-2 py-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Cargando favoritos...</div> : isError ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">No se pudieron cargar tus favoritos.</div> : recentItems.length === 0 ? <div className="py-6 text-center"><Heart className="mx-auto mb-2 h-8 w-8 text-slate-300" /><p className="text-sm text-slate-600">Todavía no guardaste productos.</p><Link href="/catalog" className="mt-3 inline-block text-sm font-medium text-blue-700 hover:underline">Explorar catálogo</Link></div> : <div className="divide-y">
        {recentItems.map(item => <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><Link href={`/product/${item.productId}`} className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" /> : <Package className="h-6 w-6 text-blue-200" />}</Link><div className="min-w-0 flex-1"><Link href={`/product/${item.productId}`} className="line-clamp-1 font-medium text-slate-900 hover:text-blue-700">{item.name}</Link><p className="text-sm text-slate-500">{item.sellerName || "Tienda"}</p><p className="text-sm font-semibold text-blue-700">₲ {Number(item.price || 0).toLocaleString("es-PY")}</p></div><Button variant="ghost" size="icon" aria-label={`Quitar ${item.name} de favoritos`} onClick={() => onRemove(item.productId)} disabled={isRemoving}><Heart className="h-4 w-4 fill-rose-500 text-rose-500" /></Button></div>)}
      </div>}
      {!isLoading && !isError && items.length > 3 && <Link href="/wishlist" className="mt-4 flex items-center justify-center gap-1 text-sm font-medium text-blue-700 hover:underline">Ver {items.length - 3} favoritos más <ArrowRight className="h-4 w-4" /></Link>}
    </CardContent>
  </Card>;
}
