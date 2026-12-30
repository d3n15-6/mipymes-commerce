import { OldPrice } from "@/components/ProductCard";
import { useState } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, List, Loader2, Package, ShoppingCart, Trash2, Grid2X2 } from "lucide-react";
import { toast } from "sonner";

const formatGs = (value: number) => `₲ ${value.toLocaleString("es-PY")}`;

type WishlistItem = {
  id: number;
  productId: number;
  name: string;
  price: number;
  originalPrice?: number;
  stock: number | null;
  imageUrl: string | null;
  rating: number | null;
  totalReviews: number | null;
  sellerName: string | null;
};

function ProductImage({ item, className }: { item: WishlistItem; className: string }) {
  return <div className={`flex items-center justify-center overflow-hidden bg-slate-100 ${className}`}>
    {item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover" /> : <Package className="h-1/3 w-1/3 text-blue-200" />}
  </div>;
}

export default function Wishlist() {
  const { user, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();
  const wishlistQuery = trpc.wishlist.getItems.useQuery(undefined, { enabled: Boolean(user) });
  const removeItem = trpc.wishlist.removeItem.useMutation({
    onSuccess: () => { utils.wishlist.getItems.invalidate(); toast.success("Producto quitado de favoritos"); },
    onError: error => toast.error(error.message),
  });
  const addToCart = trpc.cart.addItem.useMutation({
    onSuccess: () => toast.success("Producto añadido al carrito"),
    onError: error => toast.error(error.message),
  });
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  if (authLoading) return <><Navbar /><main className="mx-auto max-w-7xl px-4 py-20 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" /></main><Footer /></>;
  if (!user) return <><Navbar /><main className="mx-auto max-w-7xl px-4 py-20 text-center"><Heart className="mx-auto mb-4 h-16 w-16 text-slate-300" /><h1 className="mb-4 text-3xl font-bold">Inicia sesión para ver tus favoritos</h1><p className="mb-8 text-slate-600">Guarda productos y encuéntralos fácilmente cuando vuelvas.</p><Button size="lg" onClick={() => startLogin()}>Iniciar sesión</Button></main><Footer /></>;

  const items = (wishlistQuery.data ?? []) as WishlistItem[];
  const remove = (productId: number) => removeItem.mutate({ productId });
  const add = (productId: number) => addToCart.mutate({ productId, quantity: 1 });

  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="mx-auto max-w-7xl px-4 py-8">
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-4xl font-bold">Mi lista de favoritos</h1><p className="mt-2 text-slate-600">{items.length} {items.length === 1 ? "producto guardado" : "productos guardados"}</p></div><div className="flex gap-2"><Button variant={viewMode === "grid" ? "default" : "outline"} size="sm" onClick={() => setViewMode("grid")} aria-label="Vista de cuadrícula"><Grid2X2 className="h-4 w-4" /></Button><Button variant={viewMode === "list" ? "default" : "outline"} size="sm" onClick={() => setViewMode("list")} aria-label="Vista de lista"><List className="h-4 w-4" /></Button></div></div>
    {wishlistQuery.isLoading ? <div className="py-20 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" /><p className="mt-3 text-sm text-slate-500">Cargando tus favoritos...</p></div> : wishlistQuery.isError ? <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-700">No se pudieron cargar tus favoritos. Intenta nuevamente.</div> : items.length === 0 ? <div className="rounded-xl bg-white py-20 text-center shadow-sm"><Heart className="mx-auto mb-4 h-16 w-16 text-slate-300" /><h2 className="mb-3 text-2xl font-bold">Tu lista de favoritos está vacía</h2><p className="mb-8 text-slate-600">Guarda productos del catálogo para comprarlos más adelante.</p><Link href="/catalog"><Button>Explorar productos</Button></Link></div> : viewMode === "grid" ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{items.map(item => <Card key={item.id} className="overflow-hidden"><div className="relative"><Link href={`/product/${item.productId}`}><ProductImage item={item} className="h-48" /></Link><Button variant="secondary" size="icon" className="absolute left-3 top-3 rounded-full" onClick={() => remove(item.productId)} disabled={removeItem.isPending} aria-label={`Quitar ${item.name} de favoritos`}><Heart className="h-5 w-5 fill-rose-500 text-rose-500" /></Button></div><CardContent className="space-y-3 p-4"><div><Link href={`/product/${item.productId}`} className="line-clamp-2 text-lg font-semibold hover:text-blue-700">{item.name}</Link><p className="text-sm text-slate-600">{item.sellerName || "Tienda"}</p></div><div className="flex items-center justify-between"><span className="text-xl font-bold text-blue-600">{formatGs(Number(item.price))} <OldPrice value={item.originalPrice} /></span>{item.stock && item.stock > 0 ? <span className="text-xs text-green-700">Disponible</span> : <span className="text-xs text-red-600">Agotado</span>}</div><Button className="w-full" disabled={!item.stock || item.stock < 1 || addToCart.isPending} onClick={() => add(item.productId)}><ShoppingCart className="mr-2 h-4 w-4" />Agregar al carrito</Button></CardContent></Card>)}</div> : <div className="space-y-4">{items.map(item => <Card key={item.id}><CardContent className="flex flex-wrap items-center gap-4 p-4"><Link href={`/product/${item.productId}`}><ProductImage item={item} className="h-28 w-28 rounded-lg" /></Link><div className="min-w-0 flex-1"><Link href={`/product/${item.productId}`} className="text-xl font-semibold hover:text-blue-700">{item.name}</Link><p className="text-sm text-slate-600">{item.sellerName || "Tienda"}</p><p className="mt-2 text-xl font-bold text-blue-600">{formatGs(Number(item.price))} <OldPrice value={item.originalPrice} /></p><p className={`text-sm ${item.stock && item.stock > 0 ? "text-green-700" : "text-red-600"}`}>{item.stock && item.stock > 0 ? "Disponible" : "Agotado"}</p></div><div className="flex items-center gap-2"><Button disabled={!item.stock || item.stock < 1 || addToCart.isPending} onClick={() => add(item.productId)}><ShoppingCart className="mr-2 h-4 w-4" />Agregar</Button><Button variant="outline" size="icon" onClick={() => remove(item.productId)} disabled={removeItem.isPending} aria-label={`Quitar ${item.name} de favoritos`}><Trash2 className="h-4 w-4 text-red-600" /></Button></div></CardContent></Card>)}</div>}
  </main><Footer /></div>;
}
