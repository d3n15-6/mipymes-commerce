import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Checkout() {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderData, setOrderData] = useState({
    sellerId: 0,
    discount: 0,
    shipping: 0,
  });
  const [formData, setFormData] = useState({
    address: "",
    city: "",
    phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("transferencia");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: cartItems = [] } = trpc.cart.getItems.useQuery();
  const { data: storeSettings } = trpc.storeSettings.getForSeller.useQuery({ sellerId: orderData.sellerId }, { enabled: orderData.sellerId > 0 });
  const createOrderMutation = trpc.orders.create.useMutation();

  // Derive sellerId from first cart item (will be set by user or from product)
  useEffect(() => {
    if (cartItems.length > 0) {
      setOrderData(prev => ({ ...prev, sellerId: Number((cartItems[0] as any).sellerId) }));
    }
  }, [cartItems]);

  useEffect(() => {
    if (storeSettings) {
      setOrderData(prev => ({ ...prev, shipping: Number(storeSettings.shippingCost ?? 0) }));
      const firstMethod = String(storeSettings.paymentMethods ?? "transferencia").split(",")[0]?.trim();
      if (firstMethod) setPaymentMethod(firstMethod);
    }
  }, [storeSettings]);

  const subtotal = cartItems.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
  const total = subtotal - orderData.discount + orderData.shipping;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.address.trim()) newErrors.address = "La dirección es requerida";
    if (!formData.city.trim()) newErrors.city = "La ciudad es requerida";
    if (!formData.phone.trim()) newErrors.phone = "El teléfono es requerido";
    if (!/^\+?595\s?9\s?\d{3,4}\s?\d{4}$/.test(formData.phone)) {
      newErrors.phone = "Formato de teléfono inválido";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProcessPayment = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión para continuar");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Tu carrito está vacío");
      return;
    }

    if (!validateForm()) {
      toast.error("Por favor completa todos los campos correctamente");
      return;
    }

    setIsProcessing(true);
    try {
      // Create order
      const result = await createOrderMutation.mutateAsync({
        sellerId: orderData.sellerId,
        idempotencyKey: crypto.randomUUID(),
        deliveryAddress: `${formData.address.trim()}, ${formData.city.trim()}`,
        phone: formData.phone.trim(),
        paymentMethod,
        items: cartItems.map((item: any) => ({
          productId: Number(item.productId ?? item.id),
          quantity: Number(item.quantity),
        })),
      });

      if (result.success) {
        // Redirect to PagoPar payment page
        // In a real implementation, you would call your backend to generate the PagoPar transaction
        toast.success(`Orden #${result.orderId} creada. Total confirmado: ₲${(result.totalAmount / 1000).toFixed(0)}k`);
        // window.location.href = `https://www.pagopar.com/pagos/${pagoparHash}`;
      }
    } catch (error) {
      toast.error("Error al procesar la orden");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-4">Inicia Sesión para Continuar</h1>
          <p className="text-slate-600 mb-8">Necesitas estar autenticado para completar tu compra</p>
          <Button size="lg">Iniciar Sesión</Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Checkout</h1>
          <p className="text-slate-600">Completa tu compra de forma segura</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Información de Envío</CardTitle>
                <CardDescription>Verifica tus datos de entrega</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nombre</Label>
                    <Input value={user.name || ""} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={user.email || ""} readOnly />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Dirección</Label>
                  <Input
                    id="address"
                    placeholder="Calle, número, apartamento"
                    value={formData.address}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, address: e.target.value }));
                      if (errors.address) setErrors(prev => ({ ...prev, address: "" }));
                    }}
                  />
                  {errors.address && <p className="text-xs text-red-600">{errors.address}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">Ciudad</Label>
                    <Input
                      id="city"
                      placeholder="Asunción"
                      value={formData.city}
                      onChange={(e) => {
                        setFormData(prev => ({ ...prev, city: e.target.value }));
                        if (errors.city) setErrors(prev => ({ ...prev, city: "" }));
                      }}
                    />
                    {errors.city && <p className="text-xs text-red-600">{errors.city}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono</Label>
                    <Input
                      id="phone"
                      placeholder="+595 9 XXXX XXXX"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData(prev => ({ ...prev, phone: e.target.value }));
                        if (errors.phone) setErrors(prev => ({ ...prev, phone: "" }));
                      }}
                    />
                    {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Método de Pago</CardTitle>
                <CardDescription>Selecciona cómo deseas pagar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Método de pago</Label>
                  <select
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {(storeSettings?.paymentMethods ?? "transferencia").split(",").map((method) => method.trim()).filter(Boolean).map((method) => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                  {storeSettings?.paymentAlias && <p className="text-sm text-slate-600">Alias de transferencia: <strong>{storeSettings.paymentAlias}</strong></p>}
                </div>

                <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 opacity-50">
                  <p className="font-semibold text-slate-700 mb-2">Stripe (Próximamente)</p>
                  <p className="text-sm text-slate-600">
                    Pagos internacionales con Stripe
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Resumen de Orden</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 border-b pb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-semibold">₲{(subtotal / 1000).toFixed(0)}k</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Envío</span>
                    <span className="font-semibold">₲{(orderData.shipping / 1000).toFixed(0)}k</span>
                  </div>
                  {orderData.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Descuento</span>
                      <span className="font-semibold">-₲{(orderData.discount / 1000).toFixed(0)}k</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-blue-600">₲{(total / 1000).toFixed(0)}k</span>
                </div>

                <Button
                  onClick={handleProcessPayment}
                  disabled={isProcessing || cartItems.length === 0}
                  size="lg"
                  className="w-full"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    "Proceder al Pago"
                  )}
                </Button>

                <p className="text-xs text-slate-500 text-center">
                  Al hacer clic, aceptas nuestros términos y condiciones
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
