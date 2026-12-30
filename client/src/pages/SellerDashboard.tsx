import { keepPreviousData } from "@tanstack/react-query";
import Pager from "@/components/Pager";
import { useDebounced } from "@/lib/useDebounced";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ClipboardList, CreditCard, Edit, Eye, FileDown, Filter, Image as ImageIcon, Loader2, Package, Plus, Search, Settings2, Star, Trash2, TrendingUp, Truck, UserRound } from "lucide-react";
import SellerAnalytics from "@/components/SellerAnalytics";
import DeliveryManagement from "@/components/DeliveryManagement";
import BulkProductImport from "@/components/BulkProductImport";
import InventoryManagement from "@/components/InventoryManagement";
import PaymentCollection from "@/components/PaymentCollection";
import PaymentMethodsPicker from "@/components/PaymentMethodsPicker";
import { paymentMethodLabel } from "@shared/payments";
import SellerCategories from "@/components/SellerCategories";
import SellerCustomers from "@/components/SellerCustomers";
import SellerDiscounts from "@/components/SellerDiscounts";

type Product = {
  id: number;
  name: string;
  sku: string | null;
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
  sku: string;
  price: string;
  stock: string;
  categoryId: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
};

type OrderRow = {
  id: number;
  createdAt: Date | string;
  totalAmount: number;
  status: string | null;
  paymentMethod: string | null;
  deliveryAddress: string | null;
  phone: string | null;
};

const emptyForm: ProductForm = { name: "", sku: "", price: "", stock: "", categoryId: "", description: "", imageUrl: "", isActive: true };
const money = (value: number) => `₲${Number(value || 0).toLocaleString("es-PY")}`;
const orderStatuses = ["all", "pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"] as const;

type OrderStatusFilter = (typeof orderStatuses)[number];

export default function SellerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const enabled = user?.role === "seller";
  const categoriesQuery = trpc.products.getCategoriesForSeller.useQuery();
  const profileQuery = trpc.auth.getSellerProfile.useQuery(undefined, { enabled });
  const analyticsQuery = trpc.analytics.seller.useQuery({ days: 30 }, { enabled });
  const settingsQuery = trpc.storeSettings.get.useQuery(undefined, { enabled });
  const paymentQuery = trpc.payments.getConfig.useQuery(undefined, { enabled });
  const utils = trpc.useUtils();

  const createProduct = trpc.products.create.useMutation({ onSuccess: async () => { await Promise.all([utils.products.listMine.invalidate(), utils.products.mineSummary.invalidate()]); toast.success("Producto creado correctamente"); }, onError: error => toast.error(error.message) });
  const updateProduct = trpc.products.update.useMutation({ onSuccess: async () => { await Promise.all([utils.products.listMine.invalidate(), utils.products.mineSummary.invalidate()]); toast.success("Producto actualizado correctamente"); }, onError: error => toast.error(error.message) });
  const deleteProduct = trpc.products.delete.useMutation({ onSuccess: async () => { await Promise.all([utils.products.listMine.invalidate(), utils.products.mineSummary.invalidate()]); toast.success("Producto desactivado del catálogo"); }, onError: error => toast.error(error.message) });
  const updateProfile = trpc.auth.updateSellerProfile.useMutation({ onSuccess: () => utils.auth.getSellerProfile.invalidate() });
  const saveSettings = trpc.storeSettings.save.useMutation({ onSuccess: () => utils.storeSettings.get.invalidate() });
  const updateOrderStatus = trpc.orders.updateStatus.useMutation({ onSuccess: () => { utils.orders.listBySeller.invalidate(); utils.orders.getBySeller.invalidate(); utils.orders.getDetails.invalidate(); } });
  const savePayment = trpc.payments.saveConfig.useMutation({ onSuccess: () => utils.payments.getConfig.invalidate() });

  const [productForm, setProductForm] = useState<ProductForm>(emptyForm);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [productFilter, setProductFilter] = useState<"all" | "active" | "inactive" | "low-stock">("all");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productSort, setProductSort] = useState<"recent" | "name" | "price-low" | "price-high" | "stock-low">("recent");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<OrderStatusFilter>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [profileForm, setProfileForm] = useState({ businessName: "", businessDescription: "", phone: "", email: "", city: "", website: "" });
  const [settingsForm, setSettingsForm] = useState({ minimumOrderAmount: "", shippingCost: "", freeShippingThreshold: "", businessHours: "", whatsapp: "", paymentMethods: "", paymentAlias: "" });
  const [paymentForm, setPaymentForm] = useState({ gateway: "", publicKey: "", privateKey: "" });

  const [productPage, setProductPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);
  const [productPageSize, setProductPageSize] = useState(20);
  const [orderPageSize, setOrderPageSize] = useState(20);
  const productSearchTerm = useDebounced(productSearch);
  const orderSearchTerm = useDebounced(orderSearch);
  const productsQuery = trpc.products.listMine.useQuery({
    page: productPage, pageSize: productPageSize, search: productSearchTerm || undefined, status: productFilter, sort: productSort,
    categoryId: productCategoryFilter === "all" ? undefined : Number(productCategoryFilter),
  }, { enabled, placeholderData: keepPreviousData });
  const productsSummary = trpc.products.mineSummary.useQuery(undefined, { enabled });
  const ordersQuery = trpc.orders.listBySeller.useQuery({ page: orderPage, pageSize: orderPageSize, search: orderSearchTerm || undefined, status: orderFilter }, { enabled, placeholderData: keepPreviousData });
  const products = (productsQuery.data?.items ?? []) as Product[];
  const categories = categoriesQuery.data ?? [];
  const analytics = analyticsQuery.data;
  const profile = profileQuery.data;
  const orders = (ordersQuery.data?.items ?? []) as OrderRow[];
  const detailQuery = trpc.orders.getDetails.useQuery({ orderId: selectedOrderId ?? 0 }, { enabled: enabled && selectedOrderId !== null });

  useEffect(() => {
    if (profile) setProfileForm({ businessName: profile.businessName ?? "", businessDescription: profile.businessDescription ?? "", phone: profile.phone ?? "", email: profile.email ?? "", city: profile.city ?? "", website: profile.website ?? "" });
  }, [profile]);
  useEffect(() => {
    if (settingsQuery.data) setSettingsForm({ minimumOrderAmount: String(settingsQuery.data.minimumOrderAmount ?? ""), shippingCost: String(settingsQuery.data.shippingCost ?? ""), freeShippingThreshold: String(settingsQuery.data.freeShippingThreshold ?? ""), businessHours: settingsQuery.data.businessHours ?? "", whatsapp: settingsQuery.data.whatsapp ?? "", paymentMethods: settingsQuery.data.paymentMethods ?? "", paymentAlias: settingsQuery.data.paymentAlias ?? "" });
  }, [settingsQuery.data]);
  useEffect(() => {
    if (paymentQuery.data) setPaymentForm({ gateway: paymentQuery.data.gateway ?? "", publicKey: paymentQuery.data.publicKey ?? "", privateKey: "" });
  }, [paymentQuery.data]);

  const filteredProducts = products;
  const filteredOrders = orders;

  const resetProductForm = () => { setProductForm({ ...emptyForm, categoryId: categories[0] ? String(categories[0].id) : "" }); setEditingProductId(null); };
  const openNewProduct = () => { resetProductForm(); setIsProductDialogOpen(true); };
  const openEditProduct = (product: Product) => { setEditingProductId(product.id); setProductForm({ name: product.name, sku: product.sku ?? "", price: String(product.price), stock: String(product.stock ?? 0), categoryId: String(product.categoryId), description: product.description ?? "", imageUrl: product.imageUrl ?? "", isActive: product.isActive === 1 }); setIsProductDialogOpen(true); };

  const saveProduct = async () => {
    const input = { name: productForm.name.trim(), sku: productForm.sku.trim(), price: Number(productForm.price), stock: Number(productForm.stock), categoryId: Number(productForm.categoryId), description: productForm.description.trim(), imageUrl: productForm.imageUrl.trim(), isActive: productForm.isActive };
    if (!input.name || !Number.isFinite(input.price) || input.price < 0 || !Number.isInteger(input.stock) || input.stock < 0 || !productForm.categoryId) return;
    if (editingProductId === null) await createProduct.mutateAsync(input);
    else await updateProduct.mutateAsync({ ...input, id: editingProductId });
    setIsProductDialogOpen(false); resetProductForm();
  };

  const deactivateProduct = async (id: number) => {
    if (!window.confirm("El producto dejará de aparecer en el catálogo, pero se conservará en la base de datos. ¿Continuar?")) return;
    await deleteProduct.mutateAsync({ id });
  };

  const toggleProductVisibility = async (product: Product) => {
    await updateProduct.mutateAsync({ id: product.id, isActive: product.isActive === 0 });
  };

  const changeOrderStatus = async (orderId: number, status: "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled") => {
    if (status === "cancelled" && !window.confirm("Se repondrá el stock reservado y la orden quedará cancelada. ¿Continuar?")) return;
    await updateOrderStatus.mutateAsync({ orderId, status });
  };

  const exportOrders = async () => {
    const all = await utils.client.orders.exportBySeller.query({ search: orderSearchTerm || undefined, status: orderFilter });
    const header = ["Orden", "Fecha", "Total", "Estado", "Pago", "Dirección"];
    const rows = all.map(order => [order.id, new Date(order.createdAt).toLocaleDateString("es-PY"), order.totalAmount, orderStatusLabel(order.status), order.paymentMethod ?? "", order.deliveryAddress ?? ""]);
    const csv = [header, ...rows].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "ordenes-vendedor.csv"; link.click(); URL.revokeObjectURL(url);
  };

  const loading = authLoading || productsQuery.isLoading || categoriesQuery.isLoading || profileQuery.isLoading;
  if (loading) return <><Navbar /><main className="max-w-7xl mx-auto px-4 py-16 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /><p className="mt-3 text-slate-600">Cargando datos de tu tienda...</p></main><Footer /></>;
  if (!user || user.role !== "seller") return <><Navbar /><main className="max-w-7xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-bold">Acceso exclusivo para vendedores</h1><p className="mt-2 text-slate-600">Inicia sesión con una cuenta de vendedor para administrar la tienda.</p></main><Footer /></>;

  const activeProducts = productsSummary.data?.active ?? 0;
  const lowStockProducts = productsSummary.data?.lowStock ?? 0;
  const summary = analytics?.summary;
  const mutationPending = createProduct.isPending || updateProduct.isPending;

  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="max-w-7xl mx-auto px-4 py-8">
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><div><p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Comercio electrónico</p><h1 className="text-4xl font-bold mb-2">Panel de vendedor</h1><p className="text-slate-600">{profile?.businessName || "Administra tu tienda"} · catálogo, pedidos y operación en un solo lugar.</p></div><div className="flex flex-wrap gap-2"><Link href="/seller-operations"><a><Button variant="outline"><ClipboardList className="mr-2 h-4 w-4" />Centro de operaciones</Button></a></Link><Link href="/seller-dashboard/products/new"><a><Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="mr-2 h-4 w-4" />Crear producto</Button></a></Link><Button variant="outline" onClick={openNewProduct}><Plus className="mr-2 h-4 w-4" />Publicar producto</Button></div></div>
    <div className="grid grid-cols-2 gap-4 mb-8 lg:grid-cols-5"><Stat title="Productos activos" value={activeProducts} icon={<Package className="h-8 w-8 text-blue-600 opacity-25" />} /><Stat title="Stock bajo" value={lowStockProducts} detail="5 unidades o menos" icon={<Filter className="h-8 w-8 text-orange-500 opacity-25" />} /><Stat title="Calificación" value={profile?.rating ? (Number(profile.rating) / 10).toFixed(1) : "—"} detail={`${profile?.totalReviews ?? 0} reseñas`} icon={<Star className="h-8 w-8 text-yellow-500 opacity-25" />} /><Stat title="Ventas 30 días" value={money(Number(summary?.revenue ?? 0))} icon={<TrendingUp className="h-8 w-8 text-green-600 opacity-25" />} /><Stat title="Órdenes 30 días" value={Number(summary?.orders ?? 0)} icon={<Eye className="h-8 w-8 text-purple-600 opacity-25" />} /></div>

    <Tabs defaultValue="products" className="w-full"><TabsList className="grid w-full grid-cols-3 md:grid-cols-10"><TabsTrigger value="products">Catálogo</TabsTrigger><TabsTrigger value="discounts">Descuentos</TabsTrigger><TabsTrigger value="categories">Categorías</TabsTrigger><TabsTrigger value="customers">Clientes</TabsTrigger><TabsTrigger value="inventory">Inventario</TabsTrigger><TabsTrigger value="orders">Pedidos</TabsTrigger><TabsTrigger value="delivery"><Truck className="mr-1 h-4 w-4" />Delivery</TabsTrigger><TabsTrigger value="analytics">Análisis</TabsTrigger><TabsTrigger value="payments"><CreditCard className="mr-1 h-4 w-4" />Pagos</TabsTrigger><TabsTrigger value="settings"><Settings2 className="mr-1 h-4 w-4" />Tienda</TabsTrigger></TabsList>
      <TabsContent value="products" className="mt-6 space-y-6"><BulkProductImport /><Card><CardHeader className="gap-4 md:flex-row md:items-center md:justify-between"><div><CardTitle>Catálogo de productos</CardTitle><CardDescription>Gestiona lo que tus clientes pueden descubrir y comprar.</CardDescription></div><div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"><div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Buscar nombre o SKU" value={productSearch} onChange={e => { setProductSearch(e.target.value); setProductPage(1); }} /></div><select className="rounded-md border px-3 py-2 text-sm" value={productCategoryFilter} onChange={e => { setProductCategoryFilter(e.target.value); setProductPage(1); }}><option value="all">Todas las categorías</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><select className="rounded-md border px-3 py-2 text-sm" value={productFilter} onChange={e => { setProductFilter(e.target.value as typeof productFilter); setProductPage(1); }}><option value="all">Todos</option><option value="active">Activos</option><option value="inactive">Inactivos</option><option value="low-stock">Stock bajo</option></select><select className="rounded-md border px-3 py-2 text-sm" value={productSort} onChange={e => { setProductSort(e.target.value as typeof productSort); setProductPage(1); }}><option value="recent">Más recientes</option><option value="name">Nombre A-Z</option><option value="price-low">Precio menor</option><option value="price-high">Precio mayor</option><option value="stock-low">Stock menor</option></select></div></CardHeader><CardContent>{productsQuery.isError ? <ErrorMessage message="No se pudieron cargar tus productos." /> : filteredProducts.length === 0 ? <EmptyMessage message={(productsSummary.data?.total ?? 0) === 0 ? "Todavía no tienes productos registrados." : "No hay productos que coincidan con el filtro."} /> : <div className="overflow-x-auto"><table className="w-full min-w-[900px]"><thead><tr className="border-b text-left"><th className="py-3 px-4">Producto</th><th className="py-3 px-4">SKU</th><th className="py-3 px-4">Categoría</th><th className="py-3 px-4">Precio</th><th className="py-3 px-4">Stock</th><th className="py-3 px-4">Estado</th><th className="py-3 px-4 text-right">Acciones</th></tr></thead><tbody>{filteredProducts.map(product => <tr key={product.id} className="border-b hover:bg-slate-50"><td className="py-3 px-4"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-slate-100">{product.imageUrl ? <img src={product.imageUrl} alt="" className="h-full w-full object-cover" /> : <ImageIcon className="h-5 w-5 text-slate-400" />}</div><div><p className="font-medium">{product.name}</p><p className="max-w-xs truncate text-xs text-slate-500">{product.description || "Sin descripción"}</p></div></div></td><td className="py-3 px-4 text-sm text-slate-600">{product.sku || "—"}</td><td className="py-3 px-4 text-sm">{categories.find(category => category.id === product.categoryId)?.name || "Sin categoría"}</td><td className="py-3 px-4 font-medium">{money(product.price)}</td><td className="py-3 px-4"><span className={(product.stock ?? 0) <= 5 ? "font-semibold text-orange-600" : ""}>{product.stock ?? 0}</span></td><td className="py-3 px-4"><span className={`rounded px-2 py-1 text-sm ${product.isActive === 1 ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}>{product.isActive === 1 ? "Activo" : "Inactivo"}</span></td><td className="py-3 px-4 text-right"><div className="flex justify-end gap-2"><button onClick={() => openEditProduct(product)} className="rounded p-2 hover:bg-blue-100" aria-label={`Editar ${product.name}`}><Edit className="h-4 w-4 text-blue-600" /></button><button onClick={() => void toggleProductVisibility(product)} className="rounded p-2 hover:bg-slate-200" aria-label={product.isActive === 1 ? `Ocultar ${product.name}` : `Publicar ${product.name}`}><Eye className="h-4 w-4 text-slate-600" /></button>{product.isActive === 1 && <button onClick={() => deactivateProduct(product.id)} className="rounded p-2 hover:bg-red-100" aria-label={`Desactivar ${product.name}`}><Trash2 className="h-4 w-4 text-red-600" /></button>}</div></td></tr>)}</tbody></table></div>}{productsQuery.data && <Pager page={productsQuery.data.page} pageCount={productsQuery.data.pageCount} total={productsQuery.data.total} pageSize={productsQuery.data.pageSize} noun="productos" busy={productsQuery.isFetching} onPage={setProductPage} onPageSize={size => { setProductPageSize(size); setProductPage(1); }} />}</CardContent></Card></TabsContent>

      <TabsContent value="inventory" className="mt-6"><InventoryManagement /></TabsContent>
      <TabsContent value="categories" className="mt-6"><SellerCategories /></TabsContent>
      <TabsContent value="discounts" className="mt-6"><SellerDiscounts /></TabsContent>
      <TabsContent value="customers" className="mt-6"><SellerCustomers /></TabsContent>
      <TabsContent value="orders" className="mt-6"><Card><CardHeader className="gap-4 md:flex-row md:items-center md:justify-between"><div><CardTitle>Pedidos de clientes</CardTitle><CardDescription>Revisa el pedido, confirma el pago y actualiza el estado de preparación.</CardDescription></div><Button variant="outline" onClick={exportOrders}><FileDown className="mr-2 h-4 w-4" />Exportar CSV</Button></CardHeader><CardContent><div className="mb-5 flex flex-col gap-2 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Buscar por orden, pago o dirección" value={orderSearch} onChange={e => { setOrderSearch(e.target.value); setOrderPage(1); }} /></div><select className="rounded-md border px-3 py-2 text-sm" value={orderFilter} onChange={e => { setOrderFilter(e.target.value as OrderStatusFilter); setOrderPage(1); }}>{orderStatuses.map(status => <option key={status} value={status}>{status === "all" ? "Todos los estados" : orderStatusLabel(status)}</option>)}</select></div>{ordersQuery.isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : ordersQuery.isError ? <ErrorMessage message="No se pudieron cargar los pedidos." /> : filteredOrders.length === 0 ? <EmptyMessage message="No hay pedidos para este filtro." /> : <div className="overflow-x-auto"><table className="w-full min-w-[800px]"><thead><tr className="border-b text-left"><th className="py-3 px-4">Pedido</th><th className="py-3 px-4">Fecha</th><th className="py-3 px-4">Total</th><th className="py-3 px-4">Estado</th><th className="py-3 px-4">Pago</th><th className="py-3 px-4 text-right">Acción</th></tr></thead><tbody>{filteredOrders.map(order => <tr key={order.id} className="border-b"><td className="py-3 px-4 font-medium">#{order.id}</td><td className="py-3 px-4">{new Date(order.createdAt).toLocaleDateString("es-PY")}</td><td className="py-3 px-4 font-medium">{money(order.totalAmount)}</td><td className="py-3 px-4"><OrderActions order={order} pending={updateOrderStatus.isPending} onChange={changeOrderStatus} /></td><td className="py-3 px-4">{order.paymentMethod || "—"}</td><td className="py-3 px-4 text-right"><Button size="sm" variant="outline" onClick={() => setSelectedOrderId(order.id)}><Eye className="mr-2 h-4 w-4" />Ver detalle</Button></td></tr>)}</tbody></table></div>}{ordersQuery.data && <Pager page={ordersQuery.data.page} pageCount={ordersQuery.data.pageCount} total={ordersQuery.data.total} pageSize={ordersQuery.data.pageSize} noun="pedidos" busy={ordersQuery.isFetching} onPage={setOrderPage} onPageSize={size => { setOrderPageSize(size); setOrderPage(1); }} />}</CardContent></Card></TabsContent>

      <TabsContent value="delivery" className="mt-6"><DeliveryManagement /></TabsContent>
      <TabsContent value="analytics" className="mt-6"><SellerAnalytics /></TabsContent>
      <TabsContent value="payments" className="mt-6"><Card className="max-w-2xl"><CardHeader><CardTitle>Configuración de pagos</CardTitle><CardDescription>Define el gateway que utilizará tu tienda. Las claves privadas solo se guardan en el servidor.</CardDescription></CardHeader><CardContent className="space-y-4"><Input placeholder="Gateway (ej. pagopar, transferencia)" value={paymentForm.gateway} onChange={e => setPaymentForm({ ...paymentForm, gateway: e.target.value })} /><Input placeholder="Clave pública" value={paymentForm.publicKey} onChange={e => setPaymentForm({ ...paymentForm, publicKey: e.target.value })} /><Input type="password" placeholder={paymentQuery.data?.hasPrivateKey ? "Clave privada guardada (déjala vacía para conservarla)" : "Clave privada"} value={paymentForm.privateKey} onChange={e => setPaymentForm({ ...paymentForm, privateKey: e.target.value })} /><Button disabled={savePayment.isPending || !paymentForm.gateway || !paymentForm.publicKey || (!paymentQuery.data?.hasPrivateKey && !paymentForm.privateKey)} onClick={() => savePayment.mutate({ gateway: paymentForm.gateway, publicKey: paymentForm.publicKey, privateKey: paymentForm.privateKey || undefined })}>{savePayment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Guardar pagos</Button></CardContent></Card></TabsContent>
      <TabsContent value="settings" className="mt-6"><div className="grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle>Perfil de tienda</CardTitle><CardDescription>La información que verán tus clientes.</CardDescription></CardHeader><CardContent className="space-y-4"><Input placeholder="Nombre de tienda" value={profileForm.businessName} onChange={e => setProfileForm({ ...profileForm, businessName: e.target.value })} /><textarea className="w-full rounded-lg border px-3 py-2" rows={3} placeholder="Descripción" value={profileForm.businessDescription} onChange={e => setProfileForm({ ...profileForm, businessDescription: e.target.value })} /><Input placeholder="Teléfono" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} /><Input placeholder="Correo" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} /><Input placeholder="Ciudad" value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} /><Input placeholder="Sitio web" value={profileForm.website} onChange={e => setProfileForm({ ...profileForm, website: e.target.value })} /><Button disabled={updateProfile.isPending} onClick={() => updateProfile.mutate(profileForm)}>Guardar perfil</Button></CardContent></Card><Card><CardHeader><CardTitle>Operación de la tienda</CardTitle><CardDescription>Condiciones que se aplican al checkout.</CardDescription></CardHeader><CardContent className="space-y-4"><div className="grid grid-cols-2 gap-4"><Input type="number" placeholder="Pedido mínimo" value={settingsForm.minimumOrderAmount} onChange={e => setSettingsForm({ ...settingsForm, minimumOrderAmount: e.target.value })} /><Input type="number" placeholder="Costo de envío" value={settingsForm.shippingCost} onChange={e => setSettingsForm({ ...settingsForm, shippingCost: e.target.value })} /><Input type="number" placeholder="Envío gratis desde" value={settingsForm.freeShippingThreshold} onChange={e => setSettingsForm({ ...settingsForm, freeShippingThreshold: e.target.value })} /><Input placeholder="Horario" value={settingsForm.businessHours} onChange={e => setSettingsForm({ ...settingsForm, businessHours: e.target.value })} /></div><Input placeholder="WhatsApp" value={settingsForm.whatsapp} onChange={e => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })} /><PaymentMethodsPicker value={settingsForm.paymentMethods} onChange={value => setSettingsForm({ ...settingsForm, paymentMethods: value })} /><Input placeholder="Alias de pago" value={settingsForm.paymentAlias} onChange={e => setSettingsForm({ ...settingsForm, paymentAlias: e.target.value })} /><Button disabled={saveSettings.isPending} onClick={() => saveSettings.mutate({ minimumOrderAmount: Number(settingsForm.minimumOrderAmount || 0), shippingCost: Number(settingsForm.shippingCost || 0), freeShippingThreshold: Number(settingsForm.freeShippingThreshold || 0), businessHours: settingsForm.businessHours, whatsapp: settingsForm.whatsapp, paymentMethods: settingsForm.paymentMethods || "transferencia", paymentAlias: settingsForm.paymentAlias })}>Guardar configuración</Button></CardContent></Card></div></TabsContent>
    </Tabs>
  </main><Footer />

  <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}><DialogContent><DialogHeader><DialogTitle>{editingProductId === null ? "Publicar producto" : "Editar producto"}</DialogTitle><DialogDescription>Completa la información comercial que verán tus clientes.</DialogDescription></DialogHeader><div className="space-y-4"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Input placeholder="Nombre del producto" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} /><Input placeholder="SKU / código interno" value={productForm.sku} onChange={e => setProductForm({ ...productForm, sku: e.target.value })} /></div><div className="grid grid-cols-2 gap-4"><Input type="number" placeholder="Precio (₲)" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} /><Input type="number" placeholder="Stock" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} /></div><select className="w-full rounded-lg border px-3 py-2" value={productForm.categoryId} onChange={e => setProductForm({ ...productForm, categoryId: e.target.value })}><option value="">Selecciona una categoría</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><textarea className="w-full rounded-lg border px-3 py-2" rows={3} placeholder="Descripción" value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} /><Input type="url" placeholder="URL pública de imagen" value={productForm.imageUrl} onChange={e => setProductForm({ ...productForm, imageUrl: e.target.value })} />{productForm.imageUrl && <img src={productForm.imageUrl} alt="Vista previa" className="h-32 w-full rounded-lg object-cover" />}<label className="flex gap-3 rounded-lg border p-3"><input type="checkbox" checked={productForm.isActive} onChange={e => setProductForm({ ...productForm, isActive: e.target.checked })} /><span className="text-sm">Producto activo y visible</span></label><div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>Cancelar</Button><Button disabled={mutationPending} onClick={saveProduct}>{mutationPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Guardar producto</Button></div></div></DialogContent></Dialog>

  <Dialog open={selectedOrderId !== null} onOpenChange={open => !open && setSelectedOrderId(null)}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Detalle del pedido {selectedOrderId ? `#${selectedOrderId}` : ""}</DialogTitle><DialogDescription>Productos, cliente, entrega e historial del pedido.</DialogDescription></DialogHeader>{detailQuery.isLoading ? <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin" /> : detailQuery.isError || !detailQuery.data ? <ErrorMessage message="No se pudo cargar el detalle del pedido." /> : <div className="space-y-6"><div className="grid gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2"><Info icon={<UserRound className="h-4 w-4" />} label="Cliente" value={detailQuery.data.customer.name || detailQuery.data.customer.email || "Cliente registrado"} /><Info icon={<Truck className="h-4 w-4" />} label="Entrega" value={detailQuery.data.order.deliveryAddress || "Sin dirección"} /><Info icon={<CreditCard className="h-4 w-4" />} label="Pago elegido" value={paymentMethodLabel(detailQuery.data.order.paymentMethod)} /><Info icon={<Package className="h-4 w-4" />} label="Estado" value={orderStatusLabel(detailQuery.data.order.status)} /></div><PaymentCollection order={detailQuery.data.order} onDone={() => { detailQuery.refetch(); }} /><div><h3 className="mb-3 font-semibold">Productos</h3><div className="divide-y rounded-lg border">{detailQuery.data.items.map(item => <div key={item.id} className="flex items-center gap-3 p-3"><div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded bg-slate-100">{item.imageUrl ? <img src={item.imageUrl} alt="" className="h-full w-full object-cover" /> : <ImageIcon className="h-4 w-4 text-slate-400" />}</div><div className="flex-1"><p className="font-medium">{item.productName || `Producto #${item.productId}`}</p><p className="text-sm text-slate-500">{item.quantity} × {money(item.priceAtPurchase)}</p></div><p className="font-semibold">{money(item.quantity * item.priceAtPurchase)}</p></div>)}</div></div><div className="flex justify-end border-t pt-4"><p className="text-lg font-bold">Total: {money(detailQuery.data.order.totalAmount)}</p></div><div><h3 className="mb-3 font-semibold">Historial</h3>{detailQuery.data.history.length === 0 ? <p className="text-sm text-slate-500">Sin cambios registrados.</p> : <div className="space-y-2">{detailQuery.data.history.map(item => <div key={item.id} className="flex justify-between rounded border p-2 text-sm"><span>{orderStatusLabel(item.fromStatus)} → {orderStatusLabel(item.toStatus)}</span><span className="text-slate-500">{new Date(item.createdAt).toLocaleString("es-PY")}</span></div>)}</div>}</div></div>}</DialogContent></Dialog>
  </div>;
}

function OrderActions({ order, pending, onChange }: { order: OrderRow; pending: boolean; onChange: (id: number, status: "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled") => void }) {
  return <div className="flex flex-col gap-2"><span className={`w-fit rounded px-2 py-1 text-sm ${statusClass(order.status)}`}>{orderStatusLabel(order.status)}</span><div className="flex flex-wrap gap-2">{order.status === "pending" && <><Button size="sm" variant="outline" disabled={pending} onClick={() => onChange(order.id, "confirmed")}>Confirmar</Button><Button size="sm" variant="outline" disabled={pending} onClick={() => onChange(order.id, "cancelled")}>Cancelar</Button></>}{order.status === "confirmed" && <><Button size="sm" variant="outline" disabled={pending} onClick={() => onChange(order.id, "preparing")}>Preparar</Button><Button size="sm" variant="outline" disabled={pending} onClick={() => onChange(order.id, "cancelled")}>Cancelar</Button></>}{order.status === "preparing" && <Button size="sm" variant="outline" disabled={pending} onClick={() => onChange(order.id, "shipped")}>En camino</Button>}{order.status === "shipped" && <Button size="sm" variant="outline" disabled={pending} onClick={() => onChange(order.id, "delivered")}>Entregada</Button>}</div></div>;
}
function Stat({ title, value, detail, icon }: { title: string; value: string | number; detail?: string; icon: React.ReactNode }) { return <Card><CardContent className="pt-5"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-600">{title}</p><p className="mt-2 text-2xl font-bold">{value}</p>{detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}</div>{icon}</div></CardContent></Card>; }
function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div><p className="flex items-center gap-2 text-xs text-slate-500">{icon}{label}</p><p className="mt-1 break-words text-sm font-medium">{value}</p></div>; }
function statusClass(status: string | null) { return ({ pending: "bg-amber-100 text-amber-800", confirmed: "bg-blue-100 text-blue-800", preparing: "bg-purple-100 text-purple-800", shipped: "bg-indigo-100 text-indigo-800", delivered: "bg-emerald-100 text-emerald-800", cancelled: "bg-red-100 text-red-800" } as Record<string, string>)[status ?? ""] ?? "bg-slate-100 text-slate-700"; }
function orderStatusLabel(status: string | null) { return ({ all: "Todos", pending: "Pendiente", confirmed: "Confirmada", preparing: "Preparando", shipped: "En camino", delivered: "Entregada", completed: "Completada", cancelled: "Cancelada", refunded: "Reembolsada" } as Record<string, string>)[status ?? ""] ?? status ?? "Sin estado"; }
function EmptyMessage({ message }: { message: string }) { return <div className="py-12 text-center text-slate-600">{message}</div>; }
function ErrorMessage({ message }: { message: string }) { return <div className="rounded-lg bg-red-50 p-4 text-red-700">{message}</div>; }
