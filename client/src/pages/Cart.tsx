import { useState } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, ShoppingCart } from "lucide-react";

// Mock cart items
const mockCartItems = [
  {
    id: 1,
    name: "Laptop Gaming",
    price: 1200000,
    quantity: 1,
    image: "💻",
    seller: "TechStore Paraguay",
  },
  {
    id: 2,
    name: "Auriculares Inalámbricos",
    price: 180000,
    quantity: 2,
    image: "🎧",
    seller: "Audio Store",
  },
  {
    id: 3,
    name: "Cámara Digital",
    price: 450000,
    quantity: 1,
    image: "📷",
    seller: "Photography Pro",
  },
];

export default function Cart() {
  const [cartItems, setCartItems] = useState(mockCartItems);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);

  const handleQuantityChange = (id: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    setCartItems(
      cartItems.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveItem = (id: number) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  const handleApplyPromo = () => {
    if (promoCode === "DESCUENTO10") {
      setDiscount(10);
    } else if (promoCode === "DESCUENTO20") {
      setDiscount(20);
    } else {
      setDiscount(0);
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discountAmount = (subtotal * discount) / 100;
  const shipping = cartItems.length > 0 ? 50000 : 0;
  const total = subtotal - discountAmount + shipping;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <ShoppingCart className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
          <p className="text-slate-600 mb-8">
            Explora nuestro catálogo y agrega productos a tu carrito
          </p>
          <Link href="/catalog">
            <a>
              <Button size="lg">Continuar Comprando</Button>
            </a>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Carrito de Compras</h1>
          <p className="text-slate-600">
            {cartItems.length} {cartItems.length === 1 ? "producto" : "productos"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 pb-4 border-b last:border-b-0 last:pb-0"
                    >
                      {/* Product Image */}
                      <div className="w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center text-4xl flex-shrink-0">
                        {item.image}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{item.name}</h3>
                        <p className="text-sm text-slate-600">{item.seller}</p>
                        <p className="text-lg font-bold text-blue-600 mt-2">
                          ₲{(item.price / 1000).toFixed(0)}k
                        </p>
                      </div>

                      {/* Quantity and Actions */}
                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-2 hover:bg-red-100 rounded text-red-600"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>

                        <div className="flex items-center gap-2 border rounded">
                          <button
                            onClick={() =>
                              handleQuantityChange(item.id, item.quantity - 1)
                            }
                            className="p-2 hover:bg-slate-100"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleQuantityChange(item.id, item.quantity + 1)
                            }
                            className="p-2 hover:bg-slate-100"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="font-bold">
                          ₲{((item.price * item.quantity) / 1000).toFixed(0)}k
                        </p>
                      </div>
                    </div>
                  ))}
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
                {/* Promo Code */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Código de Descuento
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="DESCUENTO10"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                    />
                    <Button
                      variant="outline"
                      onClick={handleApplyPromo}
                      className="flex-shrink-0"
                    >
                      Aplicar
                    </Button>
                  </div>
                  {discount > 0 && (
                    <p className="text-sm text-green-600 mt-2">
                      Descuento aplicado: {discount}%
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-semibold">
                      ₲{(subtotal / 1000).toFixed(0)}k
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Descuento ({discount}%)</span>
                      <span className="font-semibold">
                        -₲{(discountAmount / 1000).toFixed(0)}k
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-slate-600">Envío</span>
                    <span className="font-semibold">
                      ₲{(shipping / 1000).toFixed(0)}k
                    </span>
                  </div>

                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total</span>
                    <span className="text-blue-600">
                      ₲{(total / 1000).toFixed(0)}k
                    </span>
                  </div>
                </div>

                {/* Checkout Button */}
                <Button className="w-full" size="lg">
                  Proceder al Pago
                </Button>

                <Button variant="outline" className="w-full">
                  Continuar Comprando
                </Button>

                {/* Info */}
                <div className="bg-blue-50 p-4 rounded-lg text-sm text-slate-700">
                  <p className="font-semibold mb-2">Información de Envío:</p>
                  <ul className="space-y-1 text-xs">
                    <li>✓ Envío a todo Paraguay</li>
                    <li>✓ Entrega en 3-5 días hábiles</li>
                    <li>✓ Compra segura garantizada</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
