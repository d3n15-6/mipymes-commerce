import { Link } from "wouter";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatGs, ProductImage, OldPrice } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Cart() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const { data: items = [], isLoading } = trpc.cart.getItems.useQuery(undefined, { enabled: Boolean(user) });
  const options = {
    onSuccess: () => utils.cart.getItems.invalidate(),
    onError: (error: { message: string }) => { toast.error(error.message); },
  };
  const update = trpc.cart.updateItem.useMutation(options);
  const remove = trpc.cart.removeItem.useMutation(options);
  const busy = update.isPending || remove.isPending;
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Carrito de Compras</h1>
        {loading || (user && isLoading) ? <p className="py-12 text-center text-slate-500">Cargando...</p>
          : !user ? <div className="py-12 text-center"><p className="mb-4">Inicia sesión para ver tu carrito.</p><Button onClick={() => startLogin()}>Iniciar sesión</Button></div>
          : items.length === 0 ? <div className="py-12 text-center"><p className="mb-4">Tu carrito está vacío.</p><Link href="/catalog"><a><Button>Ver catálogo</Button></a></Link></div>
          : (
            <Card>
              <CardContent className="pt-6 space-y-4">
                {items.map(item => (
                  <div key={item.id} className="flex flex-wrap items-center gap-4 border-b pb-4">
                    <ProductImage url={item.imageUrl} name={item.name} className="h-20 w-20 rounded-lg" />
                    <div className="flex-1 min-w-40">
                      <Link href={`/product/${item.productId}`}><a className="font-semibold">{item.name}</a></Link>
                      <p className="text-blue-600 font-bold">{formatGs(item.price)} <OldPrice value={item.originalPrice} /></p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon" aria-label="Restar" disabled={busy || item.quantity <= 1} onClick={() => update.mutate({ cartItemId: item.id, quantity: item.quantity - 1 })}><Minus className="h-4 w-4" /></Button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <Button variant="outline" size="icon" aria-label="Sumar" disabled={busy || item.quantity >= (item.stock ?? 0)} onClick={() => update.mutate({ cartItemId: item.id, quantity: item.quantity + 1 })}><Plus className="h-4 w-4" /></Button>
                    </div>
                    <p className="w-28 text-right font-bold">{formatGs(item.price * item.quantity)}</p>
                    <Button variant="ghost" size="icon" aria-label="Eliminar" disabled={busy} onClick={() => remove.mutate({ cartItemId: item.id })}><Trash2 className="h-5 w-5 text-red-600" /></Button>
                  </div>
                ))}
                <div className="flex justify-between text-xl font-bold"><span>Total</span><span className="text-blue-600">{formatGs(total)}</span></div>
                <Link href="/checkout"><a className="block"><Button className="w-full" size="lg">Continuar con el pedido</Button></a></Link>
              </CardContent>
            </Card>
          )}
      </main>
      <Footer />
    </div>
  );
}
