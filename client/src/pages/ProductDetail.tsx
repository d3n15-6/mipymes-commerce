import { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatGs, ProductImage } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const id = Number(params?.id);
  const valid = Number.isInteger(id) && id > 0;
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const [, navigate] = useLocation();
  const [quantity, setQuantity] = useState(1);
  const { data: categories } = trpc.products.getCategories.useQuery();
  const { data: product, isLoading } = trpc.products.detail.useQuery({ id }, { enabled: valid });
  const addItem = trpc.cart.addItem.useMutation({
    onSuccess: async () => { await utils.cart.getItems.invalidate(); toast.success("Producto agregado al carrito"); },
    onError: error => toast.error(error.message),
  });
  const stock = product?.stock ?? 0;
  const categoryName = categories?.find(category => category.id === product?.categoryId)?.name;
  const buyNow = async () => {
    if (!product) return;
    try {
      await addItem.mutateAsync({ productId: product.id, quantity });
      navigate("/cart");
    } catch {
      // el mensaje de error ya se muestra con toast
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        {valid && isLoading ? <p className="py-20 text-center text-slate-500">Cargando...</p>
          : !product ? (
            <div className="py-20 text-center">
              <h1 className="text-2xl font-bold mb-4">Producto no disponible</h1>
              <Link href="/catalog"><a><Button>Volver al catálogo</Button></a></Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              <ProductImage url={product.imageUrl} name={product.name} className="h-96 rounded-lg" />
              <div className="space-y-4">
                {(categoryName || product.sku) && <p className="text-sm text-slate-500">{[categoryName, product.sku && `SKU: ${product.sku}`].filter(Boolean).join(" · ")}</p>}
                <h1 className="text-3xl font-bold">{product.name}</h1>
                <Link href={`/seller/${product.sellerId}`}><a className="text-blue-600 hover:underline">{product.sellerName}</a></Link>
                <p className="text-4xl font-bold text-blue-600">{formatGs(product.price)}</p>
                <p className="text-slate-600">{stock > 0 ? `${stock} unidades disponibles` : "Sin stock"}</p>
                {product.description && <p className="whitespace-pre-line">{product.description}</p>}
                {user?.role === "admin" ? <p className="text-slate-500">La cuenta administradora no puede comprar.</p> : (
                  <>
                    <div className="flex items-center gap-4">
                      <Button variant="outline" aria-label="Restar" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</Button>
                      <span className="w-8 text-center font-bold">{quantity}</span>
                      <Button variant="outline" aria-label="Sumar" onClick={() => setQuantity(Math.min(stock || 1, quantity + 1))}>+</Button>
                    </div>
                    <Button className="w-full" size="lg" disabled={stock < 1 || addItem.isPending}
                      onClick={() => (user ? addItem.mutate({ productId: product.id, quantity }) : startLogin())}>
                      {user ? "Agregar al Carrito" : "Inicia sesión para comprar"}
                    </Button>
                    {user && (
                      <Button className="w-full" size="lg" variant="outline" disabled={stock < 1 || addItem.isPending} onClick={buyNow}>Comprar ahora</Button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
      </main>
      <Footer />
    </div>
  );
}
