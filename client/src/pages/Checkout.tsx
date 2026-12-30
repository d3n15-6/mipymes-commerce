import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { PAYMENT_METHOD_INFO, type PaymentMethod } from "@shared/payments";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatGs } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Celulares de Paraguay: 0981123456 o +595981123456, con o sin espacios y guiones.
const isParaguayanMobile = (value: string) => /^(\+?595|0)9\d{8}$/.test(value.replace(/[\s-]/g, ""));

function Message({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="h-14 w-14 text-slate-400 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-3">{title}</h1>
        <p className="text-slate-600 mb-6">{text}</p>
        {action}
      </div>
      <Footer />
    </div>
  );
}

export default function Checkout() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const { data: groups = [], isLoading } = trpc.orders.checkoutPreview.useQuery(undefined, { enabled: Boolean(user) });
  const { data: profile } = trpc.auth.getBuyerProfile.useQuery(undefined, { enabled: user?.role === "buyer" });
  const checkout = trpc.orders.checkout.useMutation();
  const attemptKey = useRef(crypto.randomUUID());
  const [form, setForm] = useState({ address: "", city: "", phone: "", notes: "" });
  const [payments, setPayments] = useState<Record<number, PaymentMethod | "">>({});
  const [cash, setCash] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!profile) return;
    setForm(current => ({
      ...current,
      address: current.address || profile.address || "",
      city: current.city || profile.city || "",
      phone: current.phone || profile.phone || "",
    }));
  }, [profile]);

  useEffect(() => {
    if (groups.length === 0) return;
    setPayments(current => {
      const next = { ...current };
      let changed = false;
      for (const group of groups) {
        const currentMethod = next[group.sellerId];
        if (!currentMethod || !group.paymentMethods.includes(currentMethod)) {
          next[group.sellerId] = group.paymentMethods[0] ?? "";
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }, [groups]);

  if (loading || (user && isLoading)) return <Message title="Cargando..." text="" />;
  if (!user) return <Message title="Inicia sesión para continuar" text="Necesitas una cuenta para completar tu compra." action={<Button onClick={() => startLogin()}>Iniciar sesión</Button>} />;
  if (user.role === "admin") return <Message title="La cuenta administradora no puede comprar" text="Usa una cuenta de comprador." />;
  if (user.role === "seller") return <Message title="Las cuentas de vendedor no hacen pedidos" text="Para comprar, entra con una cuenta de comprador." />;
  if (user.role !== "buyer") return <Message title="Completa tu perfil de comprador" text="Antes de hacer un pedido necesitamos tus datos de comprador." action={<Link href="/register"><a><Button>Completar perfil</Button></a></Link>} />;
  if (groups.length === 0) return <Message title="Tu carrito está vacío" text="Agrega productos para hacer un pedido." action={<Link href="/catalog"><a><Button>Ver catálogo</Button></a></Link>} />;

  const selectedFor = (sellerId: number): PaymentMethod | "" => payments[sellerId] ?? "";
  const hasMissingPayment = groups.some(group => group.paymentMethods.length === 0 || !selectedFor(group.sellerId));
  const grandTotal = groups.reduce((sum, group) => sum + group.total, 0);
  const blocked = groups.some(group => group.problems.length > 0) || hasMissingPayment;

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.address.trim().length < 5) next.address = "Indica la dirección de entrega";
    if (!form.city.trim()) next.city = "Indica la ciudad";
    if (!isParaguayanMobile(form.phone)) next.phone = "Teléfono inválido. Ejemplo: 0981 123 456";
    for (const group of groups) {
      const method = selectedFor(group.sellerId);
      if (!method) next[`payment${group.sellerId}`] = "Selecciona una forma de pago";
      if (method === "efectivo") {
        const amount = Number(cash[group.sellerId]);
        if (cash[group.sellerId] && (!Number.isFinite(amount) || amount < group.total)) next[`cash${group.sellerId}`] = `Debe cubrir ${formatGs(group.total)}`;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const confirm = async () => {
    if (hasMissingPayment) return toast.error("Selecciona una forma de pago válida para cada tienda");
    if (!validate()) return toast.error("Revisa los datos del pedido");
    try {
      const result = await checkout.mutateAsync({
        attemptKey: attemptKey.current,
        deliveryAddress: `${form.address.trim()}, ${form.city.trim()}`,
        phone: form.phone.trim(),
        payments: groups.map(group => ({ sellerId: group.sellerId, method: selectedFor(group.sellerId) as PaymentMethod, expectedSubtotal: group.subtotal })),
        notes: form.notes.trim() || undefined,
        cashTendered: groups.filter(group => selectedFor(group.sellerId) === "efectivo" && Number(cash[group.sellerId]) > 0).map(group => ({ sellerId: group.sellerId, amount: Math.round(Number(cash[group.sellerId])) })),
      });
      await Promise.all([utils.orders.checkoutPreview.invalidate(), utils.cart.getItems.invalidate(), utils.orders.getByBuyer.invalidate()]);
      result.failed.forEach(item => toast.error(`${item.sellerName}: ${item.message}`));
      if (result.created.length > 0) {
        attemptKey.current = crypto.randomUUID();
        toast.success(result.created.length === 1 ? "Pedido realizado" : `${result.created.length} pedidos realizados, uno por tienda`);
        navigate("/orders");
      }
    } catch (error) {
      await utils.orders.checkoutPreview.invalidate();
      toast.error(error instanceof Error ? error.message : "No se pudo completar el pedido");
    }
  };

  const setField = (key: keyof typeof form, value: string) => { setForm(prev => ({ ...prev, [key]: value })); setErrors(prev => ({ ...prev, [key]: "" })); };
  const selectPayment = (sellerId: number, method: PaymentMethod) => { setPayments(prev => ({ ...prev, [sellerId]: method })); setErrors(prev => ({ ...prev, [`payment${sellerId}`]: "" })); };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-1">Confirmar pedido</h1>
        <p className="text-slate-600 mb-8">Elige la forma de pago que configuró cada tienda. Se crea un pedido por cada una.</p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle>Entrega</CardTitle><CardDescription>Dónde y a qué número te avisan.</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label htmlFor="address">Dirección</Label><Input id="address" placeholder="Calle, número, referencia" value={form.address} onChange={e => setField("address", e.target.value)} />{errors.address && <p className="text-xs text-red-600">{errors.address}</p>}</div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="city">Ciudad</Label><Input id="city" placeholder="Ayolas" value={form.city} onChange={e => setField("city", e.target.value)} />{errors.city && <p className="text-xs text-red-600">{errors.city}</p>}</div>
                  <div className="space-y-2"><Label htmlFor="phone">Teléfono</Label><Input id="phone" placeholder="0981 123 456" value={form.phone} onChange={e => setField("phone", e.target.value)} />{errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}</div>
                </div>
                <div className="space-y-2"><Label htmlFor="notes">Indicaciones (opcional)</Label><Input id="notes" placeholder="Portón verde, tocar timbre..." value={form.notes} onChange={e => setField("notes", e.target.value)} /></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Forma de pago por tienda</CardTitle><CardDescription>Cada tienda recibe la selección que configuró para sus pedidos.</CardDescription></CardHeader>
              <CardContent className="space-y-5">
                {groups.map(group => {
                  const selected = selectedFor(group.sellerId);
                  return <div key={group.sellerId} className="rounded-lg border p-4 space-y-3">
                    <div><p className="font-semibold">{group.sellerName}</p><p className="text-sm text-slate-500">Total de esta tienda: {formatGs(group.total)}</p></div>
                    {group.paymentMethods.length === 0 ? <p className="text-sm text-red-600">Esta tienda no configuró ninguna forma de pago válida. No puedes confirmar el pedido.</p> : <div className="space-y-2">{group.paymentMethods.map(item => (
                      <label key={item} className={`flex gap-3 rounded-lg border p-3 cursor-pointer ${selected === item ? "border-blue-600 bg-blue-50" : ""}`}>
                        <input type="radio" name={`payment-${group.sellerId}`} className="mt-1" checked={selected === item} onChange={() => selectPayment(group.sellerId, item)} />
                        <span><span className="font-semibold">{PAYMENT_METHOD_INFO[item].label}</span><span className="block text-sm text-slate-600">{PAYMENT_METHOD_INFO[item].help}</span></span>
                      </label>
                    ))}</div>}
                    {selected === "transferencia" && <div className="rounded-lg bg-slate-100 p-3 text-sm"><p className="font-semibold">Alias para transferir</p><p>{group.paymentAlias || "Consulta el alias con la tienda"}</p></div>}
                    {selected === "efectivo" && <div className="space-y-1"><Label htmlFor={`cash${group.sellerId}`}>¿Con cuánto pagarás? (opcional)</Label><Input id={`cash${group.sellerId}`} inputMode="numeric" placeholder={`Mínimo ${formatGs(group.total)}`} value={cash[group.sellerId] ?? ""} onChange={e => { setCash(prev => ({ ...prev, [group.sellerId]: e.target.value.replace(/\D/g, "") })); setErrors(prev => ({ ...prev, [`cash${group.sellerId}`]: "" })); }} />{errors[`cash${group.sellerId}`] && <p className="text-xs text-red-600">{errors[`cash${group.sellerId}`]}</p>}</div>}
                    {errors[`payment${group.sellerId}`] && <p className="text-xs text-red-600">{errors[`payment${group.sellerId}`]}</p>}
                  </div>;
                })}
              </CardContent>
            </Card>
          </div>

          <aside>
            <Card className="sticky top-20">
              <CardHeader><CardTitle>Resumen</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {groups.map(group => (
                  <div key={group.sellerId} className="space-y-1 border-b pb-3 text-sm">
                    <p className="font-semibold">{group.sellerName}</p>
                    {group.items.map(item => <p key={item.productId} className="flex justify-between text-slate-600"><span>{item.quantity} × {item.name}</span><span>{formatGs(item.price * item.quantity)}</span></p>)}
                    <p className="flex justify-between text-slate-600"><span>Envío</span><span>{group.shipping ? formatGs(group.shipping) : "Gratis"}</span></p>
                    <p className="flex justify-between font-semibold"><span>Subtotal tienda</span><span>{formatGs(group.total)}</span></p>
                    {group.problems.map(problem => <p key={problem} className="text-red-600">{problem}</p>)}
                  </div>
                ))}
                <p className="flex justify-between text-lg font-bold"><span>Total a pagar</span><span className="text-blue-600">{formatGs(grandTotal)}</span></p>
                <Button className="w-full" size="lg" disabled={checkout.isPending || blocked} onClick={confirm}>
                  {checkout.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Enviando...</> : "Confirmar pedido"}
                </Button>
                {hasMissingPayment && <p className="text-xs text-red-600 text-center">Cada tienda debe tener al menos una forma de pago válida seleccionada.</p>}
                {groups.some(group => group.problems.length > 0) && <p className="text-xs text-red-600 text-center">Corrige tu carrito antes de continuar.</p>}
                <Link href="/cart"><a className="block text-center text-sm text-blue-600">Volver al carrito</a></Link>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
