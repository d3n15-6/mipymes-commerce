import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Edit, Eye, Loader2, Package, Plus, Star, Trash2, TrendingUp } from "lucide-react";
import SellerAnalytics from "@/components/SellerAnalytics";
import DeliveryManagement from "@/components/DeliveryManagement";
import BulkProductImport from "@/components/BulkProductImport";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number | null;
  categoryId: number;
  imageUrl: string | null;
  rating: number | null;
  totalReviews: number | null;
  isActive: number;
};

type ProductForm = {
  name: string;
  price: string;
  stock: string;
  categoryId: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
};

const emptyForm: ProductForm = { name: "", price: "", stock: "", categoryId: "", description: "", imageUrl: "", isActive: true };

const money = (value: number) => `₲${Number(value || 0).toLocaleString("es-PY")}`;

export default function SellerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const productsQuery = trpc.products.getMine.useQuery(undefined, { enabled: user?.role === "seller" });
  const categoriesQuery = trpc.products.getCategories.useQuery();
  const profileQuery = trpc.auth.getSellerProfile.useQuery(undefined, { enabled: user?.role === "seller" });
  const analyticsQuery = trpc.analytics.seller.useQuery({ days: 30 }, { enabled: user?.role === "seller" });
  const ordersQuery = trpc.orders.getBySeller.useQuery(undefined, { enabled: user?.role === "seller" });
  const settingsQuery = trpc.storeSettings.get.useQuery(undefined, { enabled: user?.role === "seller" });
  const utils = trpc.useUtils();
  const createProduct = trpc.products.create.useMutation({ onSuccess: () => utils.products.getMine.invalidate() });
  const updateProduct = trpc.products.update.useMutation({ onSuccess: () => utils.products.getMine.invalidate() });
  const deleteProduct = trpc.products.delete.useMutation({ onSuccess: () => utils.products.getMine.invalidate() });
  const updateProfile = trpc.auth.updateSellerProfile.useMutation({ onSuccess: () => utils.auth.getSellerProfile.invalidate() });
  const saveSettings = trpc.storeSettings.save.useMutation({ onSuccess: () => utils.storeSettings.get.invalidate() });
  const updateOrderStatus = trpc.orders.updateStatus.useMutation({ onSuccess: () => utils.orders.getBySeller.invalidate() });

  const [formData, setFormData] = useState<ProductForm>(emptyForm);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [profileForm, setProfileForm] = useState({ businessName: "", businessDescription: "", phone: "", email: "", city: "", website: "" });
  const [settingsForm, setSettingsForm] = useState({ minimumOrderAmount: "", shippingCost: "", freeShippingThreshold: "", businessHours: "", whatsapp: "", paymentMethods: "", paymentAlias: "" });

  const products = (productsQuery.data ?? []) as Product[];
  const categories = categoriesQuery.data ?? [];
  const analytics = analyticsQuery.data;
  const profile = profileQuery.data;
  const orders = ordersQuery.data ?? [];

  useEffect(() => {
    if (profile) setProfileForm({ businessName: profile.businessName ?? "", businessDescription: profile.businessDescription ?? "", phone: profile.phone ?? "", email: profile.email ?? "", city: profile.city ?? "", website: profile.website ?? "" });
  }, [profile]);
  useEffect(() => {
    if (settingsQuery.data) setSettingsForm({ minimumOrderAmount: String(settingsQuery.data.minimumOrderAmount ?? ""), shippingCost: String(settingsQuery.data.shippingCost ?? ""), freeShippingThreshold: String(settingsQuery.data.freeShippingThreshold ?? ""), businessHours: settingsQuery.data.businessHours ?? "", whatsapp: settingsQuery.data.whatsapp ?? "", paymentMethods: settingsQuery.data.paymentMethods ?? "", paymentAlias: settingsQuery.data.paymentAlias ?? "" });
  }, [settingsQuery.data]);

  const resetProductForm = () => { setFormData({ ...emptyForm, categoryId: categories[0] ? String(categories[0].id) : "" }); setEditingProductId(null); };
  const openNewProduct = () => { resetProductForm(); setIsDialogOpen(true); };
  const openEditProduct = (product: Product) => { setEditingProductId(product.id); setFormData({ name: product.name, price: String(product.price), stock: String(product.stock ?? 0), categoryId: String(product.categoryId), description: product.description ?? "", imageUrl: product.imageUrl ?? "", isActive: product.isActive === 1 }); setIsDialogOpen(true); };

  const saveProduct = async () => {
    const input = { name: formData.name.trim(), price: Number(formData.price), stock: Number(formData.stock), description: formData.description.trim(), imageUrl: formData.imageUrl.trim(), isActive: formData.isActive };
    if (!input.name || !Number.isFinite(input.price) || input.price < 0 || !Number.isInteger(input.stock) || input.stock < 0) return;
    if (editingProductId === null) await createProduct.mutateAsync({ ...input, categoryId: Number(formData.categoryId) });
    else await updateProduct.mutateAsync({ ...input, id: editingProductId });
    setIsDialogOpen(false); resetProductForm();
  };

  const deactivateProduct = async (id: number) => {
    if (!window.confirm("El producto dejará de aparecer en el catálogo, pero se conservará en la base de datos. ¿Continuar?")) return;
    await deleteProduct.mutateAsync({ id });
  };

  const changeOrderStatus = async (orderId: number, status: "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled") => {
    if (status === "cancelled" && !window.confirm("Se repondrá el stock reservado y la orden quedará cancelada. ¿Continuar?")) return;
    await updateOrderStatus.mutateAsync({ orderId, status });
  };

  const loading = authLoading || productsQuery.isLoading || categoriesQuery.isLoading || profileQuery.isLoading;
  if (loading) return <><Navbar /><main className="max-w-7xl mx-auto px-4 py-16 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /><p className="mt-3 text-slate-600">Cargando datos reales de tu tienda...</p></main><Footer /></>;
  if (!user || user.role !== "seller") return <><Navbar /><main className="max-w-7xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-bold">Acceso exclusivo para vendedores</h1><p className="mt-2 text-slate-600">Inicia sesión con una cuenta de vendedor para administrar la tienda.</p></main><Footer /></>;

  const activeProducts = products.filter(product => product.isActive === 1).length;
  const summary = analytics?.summary;
  const mutationPending = createProduct.isPending || updateProduct.isPending;

  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="max-w-7xl mx-auto px-4 py-8">
    <div className="mb-8"><h1 className="text-4xl font-bold mb-2">Panel de Vendedor</h1><p className="text-slate-600">{profile?.businessName || "Administra tu tienda"} · información sincronizada con MySQL</p></div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <Stat title="Productos activos" value={activeProducts} icon={<Package className="h-10 w-10 text-blue-600 opacity-20" />} />
      <Stat title="Calificación" value={profile?.rating ? (Number(profile.rating) / 10).toFixed(1) : "—"} detail={`${profile?.totalReviews ?? 0} reseñas`} icon={<Star className="h-10 w-10 text-yellow-500 opacity-20" />} />
      <Stat title="Ventas últimos 30 días" value={money(Number(summary?.revenue ?? 0))} icon={<TrendingUp className="h-10 w-10 text-green-600 opacity-20" />} />
      <Stat title="Órdenes últimos 30 días" value={Number(summary?.orders ?? 0)} icon={<Eye className="h-10 w-10 text-purple-600 opacity-20" />} />
    </div>
    <Tabs defaultValue="products" className="w-full"><TabsList className="grid w-full grid-cols-4 md:grid-cols-5"><TabsTrigger value="products">Mis Productos</TabsTrigger><TabsTrigger value="orders">Órdenes</TabsTrigger><TabsTrigger value="delivery">Delivery</TabsTrigger><TabsTrigger value="analytics">Análisis</TabsTrigger><TabsTrigger value="settings">Configuración</TabsTrigger></TabsList>
      <TabsContent value="products" className="mt-6"><BulkProductImport /><Card><CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>Mis Productos</CardTitle><CardDescription>Activos e inactivos guardados en tu catálogo real.</CardDescription></div><Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}><DialogTrigger asChild><Button onClick={openNewProduct}><Plus className="mr-2 h-4 w-4" />Nuevo Producto</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{editingProductId === null ? "Publicar Nuevo Producto" : "Editar Producto"}</DialogTitle><DialogDescription>Los cambios se guardan directamente en MySQL.</DialogDescription></DialogHeader><div className="space-y-4"><Input placeholder="Nombre del producto" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} /><div className="grid grid-cols-2 gap-4"><Input type="number" placeholder="Precio (₲)" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} /><Input type="number" placeholder="Stock" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} /></div><select className="w-full px-3 py-2 border rounded-lg" value={formData.categoryId} onChange={e => setFormData({ ...formData, categoryId: e.target.value })}><option value="">Selecciona una categoría</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><textarea className="w-full px-3 py-2 border rounded-lg" rows={3} placeholder="Descripción" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} /><Input type="url" placeholder="URL pública de imagen" value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} /><label className="flex gap-3 items-start border rounded-lg p-3"><input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} /><span className="text-sm">Producto activo y visible<br /><small className="text-slate-500">Desactívalo si está temporalmente en falta.</small></span></label><div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button><Button disabled={mutationPending || !formData.categoryId} onClick={saveProduct}>{mutationPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editingProductId === null ? "Publicar" : "Guardar"}</Button></div></div></DialogContent></Dialog></CardHeader><CardContent>{productsQuery.isError ? <ErrorMessage message="No se pudieron cargar tus productos." /> : products.length === 0 ? <EmptyMessage message="Todavía no tienes productos registrados." /> : <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b text-left"><th className="py-3 px-4">Producto</th><th className="py-3 px-4">Precio</th><th className="py-3 px-4">Stock</th><th className="py-3 px-4">Estado</th><th className="py-3 px-4">Rating</th><th className="py-3 px-4">Acciones</th></tr></thead><tbody>{products.map(product => <tr key={product.id} className="border-b hover:bg-slate-50"><td className="py-3 px-4">{product.name}</td><td className="py-3 px-4">{money(product.price)}</td><td className="py-3 px-4">{product.stock ?? 0}</td><td className="py-3 px-4"><span className={`px-2 py-1 rounded text-sm ${product.isActive === 1 ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}>{product.isActive === 1 ? "Activo" : "Inactivo"}</span></td><td className="py-3 px-4">{product.rating ? Number(product.rating).toFixed(1) : "—"}</td><td className="py-3 px-4"><div className="flex gap-2"><button onClick={() => openEditProduct(product)} className="p-2 hover:bg-blue-100 rounded" aria-label={`Editar ${product.name}`}><Edit className="h-4 w-4 text-blue-600" /></button>{product.isActive === 1 && <button onClick={() => deactivateProduct(product.id)} className="p-2 hover:bg-red-100 rounded" aria-label={`Desactivar ${product.name}`}><Trash2 className="h-4 w-4 text-red-600" /></button>}</div></td></tr>)}</tbody></table></div>}</CardContent></Card></TabsContent>
      <TabsContent value="orders" className="mt-6"><Card><CardHeader><CardTitle>Órdenes de clientes</CardTitle><CardDescription>Órdenes consultadas desde la base de datos.</CardDescription></CardHeader><CardContent>{ordersQuery.isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : ordersQuery.isError ? <ErrorMessage message="No se pudieron cargar las órdenes." /> : orders.length === 0 ? <EmptyMessage message="No hay órdenes registradas para tu tienda." /> : <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b text-left"><th className="py-3 px-4">Orden</th><th className="py-3 px-4">Fecha</th><th className="py-3 px-4">Total</th><th className="py-3 px-4">Estado</th><th className="py-3 px-4">Pago</th></tr></thead><tbody>{orders.map(order => <tr key={order.id} className="border-b"><td className="py-3 px-4">#{order.id}</td><td className="py-3 px-4">{new Date(order.createdAt).toLocaleDateString("es-PY")}</td><td className="py-3 px-4">{money(order.totalAmount)}</td><td className="py-3 px-4"><div className="flex flex-col gap-2"><span className="font-medium">{orderStatusLabel(order.status)}</span>{order.status === "pending" && <div className="flex gap-2"><Button size="sm" variant="outline" disabled={updateOrderStatus.isPending} onClick={() => changeOrderStatus(order.id, "confirmed")}>Confirmar</Button><Button size="sm" variant="outline" disabled={updateOrderStatus.isPending} onClick={() => changeOrderStatus(order.id, "cancelled")}>Cancelar</Button></div>}{order.status === "confirmed" && <div className="flex gap-2"><Button size="sm" variant="outline" disabled={updateOrderStatus.isPending} onClick={() => changeOrderStatus(order.id, "preparing")}>Preparar</Button><Button size="sm" variant="outline" disabled={updateOrderStatus.isPending} onClick={() => changeOrderStatus(order.id, "cancelled")}>Cancelar</Button></div>}{order.status === "preparing" && <div className="flex gap-2"><Button size="sm" variant="outline" disabled={updateOrderStatus.isPending} onClick={() => changeOrderStatus(order.id, "shipped")}>En camino</Button><Button size="sm" variant="outline" disabled={updateOrderStatus.isPending} onClick={() => changeOrderStatus(order.id, "cancelled")}>Cancelar</Button></div>}{order.status === "shipped" && <Button size="sm" variant="outline" disabled={updateOrderStatus.isPending} onClick={() => changeOrderStatus(order.id, "delivered")}>Entregada</Button>}</div></td><td className="py-3 px-4">{order.paymentMethod}</td></tr>)}</tbody></table></div>}</CardContent></Card></TabsContent>
      <TabsContent value="delivery" className="mt-6"><DeliveryManagement orders={orders} /></TabsContent>
      <TabsContent value="analytics" className="mt-6"><SellerAnalytics /></TabsContent>
      <TabsContent value="settings" className="mt-6"><div className="grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle>Perfil de tienda</CardTitle><CardDescription>Datos reales de tu perfil de vendedor.</CardDescription></CardHeader><CardContent className="space-y-4"><Input placeholder="Nombre de tienda" value={profileForm.businessName} onChange={e => setProfileForm({ ...profileForm, businessName: e.target.value })} /><textarea className="w-full px-3 py-2 border rounded-lg" rows={3} placeholder="Descripción" value={profileForm.businessDescription} onChange={e => setProfileForm({ ...profileForm, businessDescription: e.target.value })} /><Input placeholder="Teléfono" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} /><Input placeholder="Correo" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} /><Input placeholder="Ciudad" value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} /><Input placeholder="Sitio web" value={profileForm.website} onChange={e => setProfileForm({ ...profileForm, website: e.target.value })} /><Button disabled={updateProfile.isPending} onClick={() => updateProfile.mutate(profileForm)}>Guardar perfil</Button></CardContent></Card><Card><CardHeader><CardTitle>Operación de la tienda</CardTitle><CardDescription>Configuración guardada en sellerStoreSettings.</CardDescription></CardHeader><CardContent className="space-y-4"><div className="grid grid-cols-2 gap-4"><Input type="number" placeholder="Pedido mínimo" value={settingsForm.minimumOrderAmount} onChange={e => setSettingsForm({ ...settingsForm, minimumOrderAmount: e.target.value })} /><Input type="number" placeholder="Costo de envío" value={settingsForm.shippingCost} onChange={e => setSettingsForm({ ...settingsForm, shippingCost: e.target.value })} /><Input type="number" placeholder="Envío gratis desde" value={settingsForm.freeShippingThreshold} onChange={e => setSettingsForm({ ...settingsForm, freeShippingThreshold: e.target.value })} /><Input placeholder="Horario" value={settingsForm.businessHours} onChange={e => setSettingsForm({ ...settingsForm, businessHours: e.target.value })} /></div><Input placeholder="WhatsApp" value={settingsForm.whatsapp} onChange={e => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })} /><Input placeholder="Métodos de pago separados por coma" value={settingsForm.paymentMethods} onChange={e => setSettingsForm({ ...settingsForm, paymentMethods: e.target.value })} /><Input placeholder="Alias de pago" value={settingsForm.paymentAlias} onChange={e => setSettingsForm({ ...settingsForm, paymentAlias: e.target.value })} /><Button disabled={saveSettings.isPending} onClick={() => saveSettings.mutate({ minimumOrderAmount: Number(settingsForm.minimumOrderAmount || 0), shippingCost: Number(settingsForm.shippingCost || 0), freeShippingThreshold: Number(settingsForm.freeShippingThreshold || 0), businessHours: settingsForm.businessHours, whatsapp: settingsForm.whatsapp, paymentMethods: settingsForm.paymentMethods || "transferencia", paymentAlias: settingsForm.paymentAlias })}>Guardar configuración</Button></CardContent></Card></div></TabsContent>
    </Tabs>
  </main><Footer /></div>;
}

function Stat({ title, value, detail, icon }: { title: string; value: string | number; detail?: string; icon: React.ReactNode }) { return <Card><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-600">{title}</p><p className="text-2xl font-bold mt-2">{value}</p>{detail && <p className="text-xs text-slate-600 mt-1">{detail}</p>}</div>{icon}</div></CardContent></Card>; }
function orderStatusLabel(status: string | null) { return ({ pending: "Pendiente", confirmed: "Confirmada", preparing: "Preparando", shipped: "En camino", delivered: "Entregada", completed: "Completada", cancelled: "Cancelada", refunded: "Reembolsada" } as Record<string, string>)[status ?? ""] ?? status ?? "Sin estado"; }
function EmptyMessage({ message }: { message: string }) { return <div className="text-center py-12 text-slate-600">{message}</div>; }
function ErrorMessage({ message }: { message: string }) { return <div className="rounded-lg bg-red-50 p-4 text-red-700">{message}</div>; }
