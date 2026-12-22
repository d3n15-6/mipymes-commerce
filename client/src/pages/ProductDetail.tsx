import { useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatGs, ProductImage } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Heart, Package, Share2, ShoppingCart, Store, Truck } from "lucide-react";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const id = Number(params?.id);
  const valid = Number.isInteger(id) && id > 0;
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { data: product, isLoading } = trpc.products.detail.useQuery({ id }, { enabled: valid });
  const { data: categories } = trpc.products.getCategories.useQuery();
  const { data: allProducts } = trpc.products.list.useQuery();
  const addItem = trpc.cart.addItem.useMutation({
    onSuccess: async () => { await utils.cart.getItems.invalidate(); toast.success("Producto agregado al carrito"); },
    onError: error => toast.error(error.message),
  });
  const addToWishlist = trpc.wishlist.addItem.useMutation({
    onSuccess: () => toast.success("Producto guardado en favoritos"),
    onError: error => toast.error(error.message),
  });
  const stock = product?.stock ?? 0;
  const categoryName = categories?.find(category => category.id === product?.categoryId)?.name;
  const relatedProducts = useMemo(() => (allProducts ?? []).filter(item => item.id !== id && (item.categoryId === product?.categoryId || item.sellerId === product?.sellerId)).slice(0, 4), [allProducts, id, product?.categoryId, product?.sellerId]);
  const images = product?.imageUrl ? [product.imageUrl] : [];

  const shareProduct = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: product?.name, url });
    else { await navigator.clipboard.writeText(url); toast.success("Enlace copiado"); }
  };

  const addToCart = () => {
    if (!user) return startLogin();
    addItem.mutate({ productId: product!.id, quantity });
  };

  const buyNow = async () => {
    if (!user) return startLogin();
    await addItem.mutateAsync({ productId: product!.id, quantity });
    navigate("/cart");
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        {valid && isLoading ? <p className="py-20 text-center text-slate-500">Cargando...</p>
          : !product ? (
            <div className="py-20 text-center">
              <h1 className="text-2xl font-bold mb-4">Producto no disponible</h1>
              <Link href="/catalog"><a><Button>Volver al catálogo</Button></a></Link>
            </div>
          ) : (
            <>
            <Link href="/catalog"><a className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"><ArrowLeft className="h-4 w-4" />Volver al catálogo</a></Link>
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <section>
                <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-2xl border bg-slate-50"><ProductImage url={images[activeImage]} name={product.name} className="h-[420px] w-full" />{images.length > 1 && <><button className="absolute left-3 rounded-full bg-white/90 p-2 shadow" onClick={() => setActiveImage((activeImage - 1 + images.length) % images.length)} aria-label="Imagen anterior"><ChevronLeft className="h-5 w-5" /></button><button className="absolute right-3 rounded-full bg-white/90 p-2 shadow" onClick={() => setActiveImage((activeImage + 1) % images.length)} aria-label="Imagen siguiente"><ChevronRight className="h-5 w-5" /></button></>}</div>
                <div className="mt-3 flex items-center gap-2">{images.length > 0 ? images.map((image, index) => <button key={image} onClick={() => setActiveImage(index)} className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${index === activeImage ? "border-blue-600" : "border-transparent"}`}><img src={image} alt={`${product.name} ${index + 1}`} className="h-full w-full object-cover" /></button>) : <div className="flex items-center gap-2 text-sm text-slate-500"><Package className="h-4 w-4" />Este producto todavía no tiene imágenes.</div>}</div>
              </section>
              <section className="space-y-5">
                <div className="flex items-start justify-between gap-4"><div><div className="mb-2 flex flex-wrap gap-2">{categoryName && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{categoryName}</span>}{product.sku && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">SKU: {product.sku}</span>}</div><h1 className="text-3xl font-bold tracking-tight md:text-4xl">{product.name}</h1></div><div className="flex gap-2"><Button variant="outline" size="icon" onClick={shareProduct} aria-label="Compartir producto"><Share2 className="h-4 w-4" /></Button><Button variant="outline" size="icon" disabled={addToWishlist.isPending} onClick={() => user ? addToWishlist.mutate({ productId: product.id }) : startLogin()} aria-label="Guardar en favoritos"><Heart className="h-4 w-4" /></Button></div></div>
                <Link href={`/seller/${product.sellerId}`}><a className="inline-flex items-center gap-2 font-medium text-blue-600 hover:underline"><Store className="h-4 w-4" />{product.sellerName}<span className="text-slate-400">Ver tienda</span></a></Link>
                <div><p className="text-4xl font-bold text-blue-600">{formatGs(product.price)}</p><div className="mt-2 flex items-center gap-2 text-sm">{stock > 0 ? <><span className="inline-flex items-center gap-1 font-medium text-emerald-700"><Check className="h-4 w-4" />Disponible</span><span className="text-slate-500">{stock} unidades en stock</span></> : <span className="font-medium text-red-600">Sin stock</span>}</div></div>
                {product.description && <div className="border-y py-5"><h2 className="mb-2 font-semibold">Descripción</h2><p className="whitespace-pre-line leading-7 text-slate-600">{product.description}</p></div>}
                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 sm:grid-cols-2"><div className="flex items-center gap-2"><Truck className="h-4 w-4 text-blue-600" />Consulta opciones de entrega</div><div className="flex items-center gap-2"><Package className="h-4 w-4 text-blue-600" />Compra protegida por el marketplace</div></div>
                {user?.role === "admin" ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">La cuenta administradora no puede comprar.</p> : <div className="space-y-3"><div className="flex items-center gap-3"><span className="text-sm font-medium">Cantidad</span><div className="flex items-center rounded-lg border"><Button variant="ghost" size="sm" aria-label="Restar" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</Button><span className="w-10 text-center font-semibold">{quantity}</span><Button variant="ghost" size="sm" aria-label="Sumar" onClick={() => setQuantity(Math.min(stock || 1, quantity + 1))}>+</Button></div><span className="text-sm text-slate-500">Total: {formatGs(product.price * quantity)}</span></div><div className="grid gap-3 sm:grid-cols-2"><Button size="lg" disabled={stock < 1 || addItem.isPending} onClick={addToCart}><ShoppingCart className="mr-2 h-5 w-5" />{user ? "Agregar al carrito" : "Inicia sesión para comprar"}</Button><Button size="lg" variant="outline" disabled={stock < 1 || addItem.isPending} onClick={buyNow}>Comprar ahora</Button></div></div>}
              </section>
            </div>
            {relatedProducts.length > 0 && <section className="mt-16 border-t pt-10"><div className="mb-5"><h2 className="text-2xl font-bold">También puede interesarte</h2><p className="text-slate-600">Más productos de esta tienda o de la misma categoría.</p></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{relatedProducts.map(item => <Link key={item.id} href={`/product/${item.id}`}><a className="overflow-hidden rounded-xl border bg-white transition-shadow hover:shadow-lg"><ProductImage url={item.imageUrl} name={item.name} className="h-40 w-full" /><div className="p-4"><p className="line-clamp-2 font-semibold">{item.name}</p><p className="mt-2 font-bold text-blue-600">{formatGs(item.price)}</p></div></a></Link>)}</div></section>}
            </>
          )}
      </main>
      <Footer />
    </div>
  );
}
