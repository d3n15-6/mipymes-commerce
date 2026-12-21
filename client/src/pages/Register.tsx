import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Register() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const [registerRole] = useState<"buyer" | "seller">(() => {
    try {
      return localStorage.getItem("mipymes-login-role") === "seller" ? "seller" : "buyer";
    } catch {
      return "buyer";
    }
  });
  const [buyerData, setBuyerData] = useState({
    phone: "",
    address: "",
    city: "",
    country: "",
    gender: undefined as "male" | "female" | "non_binary" | "prefer_not_to_say" | undefined,
  });
  const [sellerData, setSellerData] = useState({
    businessName: "",
    businessDescription: "",
    businessCategory: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    country: "",
    website: "",
  });

  const registerBuyerMutation = trpc.auth.registerBuyer.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      toast.success("Perfil de comprador creado exitosamente");
      navigate("/");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const registerSellerMutation = trpc.auth.registerSeller.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      toast.success("Perfil de vendedor creado exitosamente");
      navigate("/seller-dashboard");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  useEffect(() => {
    if (user?.role === "seller") navigate("/seller-dashboard");
    if (user?.role === "admin") navigate("/admin");
  }, [user, navigate]);

  // Primero se crea la cuenta; la elección se recuerda para mostrar el formulario correcto al volver.
  const continueAs = (role: "buyer" | "seller") => {
    try {
      localStorage.setItem("mipymes-login-role", role);
      if (role === "seller") sessionStorage.setItem("mipymes-wants-seller", "1");
      else sessionStorage.removeItem("mipymes-wants-seller");
    } catch {}
    startLogin();
  };

  if (loading) return null;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Crea tu cuenta</CardTitle>
            <CardDescription>Elige cómo vas a usar MiPyMEs Market. Primero crearás tu cuenta y después completarás tus datos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full" size="lg" onClick={() => continueAs("seller")}>Soy vendedor / MiPyME</Button>
            <Button className="w-full" size="lg" variant="outline" onClick={() => continueAs("buyer")}>Soy comprador</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Tabs defaultValue={registerRole} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="buyer">Soy Comprador</TabsTrigger>
            <TabsTrigger value="seller">Soy Vendedor/MiPyME</TabsTrigger>
          </TabsList>

          <TabsContent value="buyer">
            <Card>
              <CardHeader>
                <CardTitle>Crear Perfil de Comprador</CardTitle>
                <CardDescription>Completa tu información personal para comenzar a comprar</CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    registerBuyerMutation.mutate(buyerData);
                  }}
                  className="space-y-4"
                >
                  <div>
                    <Label htmlFor="buyer-phone">Teléfono</Label>
                    <Input
                      id="buyer-phone"
                      type="tel"
                      value={buyerData.phone}
                      onChange={(e) => setBuyerData({ ...buyerData, phone: e.target.value })}
                      placeholder="+595 123 456 789"
                    />
                  </div>
                  <div>
                    <Label htmlFor="buyer-address">Dirección</Label>
                    <Input
                      id="buyer-address"
                      value={buyerData.address}
                      onChange={(e) => setBuyerData({ ...buyerData, address: e.target.value })}
                      placeholder="Calle Principal 123"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="buyer-city">Ciudad</Label>
                      <Input
                        id="buyer-city"
                        value={buyerData.city}
                        onChange={(e) => setBuyerData({ ...buyerData, city: e.target.value })}
                        placeholder="Asunción"
                      />
                    </div>
                    <div>
                      <Label htmlFor="buyer-country">País</Label>
                      <Input
                        id="buyer-country"
                        value={buyerData.country}
                        onChange={(e) => setBuyerData({ ...buyerData, country: e.target.value })}
                        placeholder="Paraguay"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="buyer-gender">Género (opcional)</Label>
                    <select id="buyer-gender" value={buyerData.gender || ""} onChange={(e) => setBuyerData({ ...buyerData, gender: (e.target.value || undefined) as typeof buyerData.gender })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
                      <option value="">Prefiero no indicarlo</option>
                      <option value="male">Hombre</option>
                      <option value="female">Mujer</option>
                      <option value="non_binary">No binario</option>
                    </select>
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={registerBuyerMutation.isPending}
                  >
                    {registerBuyerMutation.isPending ? "Creando perfil..." : "Crear Perfil"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="seller">
            <Card>
              <CardHeader>
                <CardTitle>Crear Perfil de Vendedor/MiPyME</CardTitle>
                <CardDescription>Registra tu negocio para comenzar a vender</CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    registerSellerMutation.mutate(sellerData);
                  }}
                  className="space-y-4"
                >
                  <div>
                    <Label htmlFor="seller-business-name">Nombre del Negocio *</Label>
                    <Input
                      id="seller-business-name"
                      value={sellerData.businessName}
                      onChange={(e) => setSellerData({ ...sellerData, businessName: e.target.value })}
                      placeholder="Mi Tienda"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="seller-description">Descripción del Negocio</Label>
                    <Input
                      id="seller-description"
                      value={sellerData.businessDescription}
                      onChange={(e) => setSellerData({ ...sellerData, businessDescription: e.target.value })}
                      placeholder="Describe tu negocio..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="seller-category">Categoría</Label>
                    <Input
                      id="seller-category"
                      value={sellerData.businessCategory}
                      onChange={(e) => setSellerData({ ...sellerData, businessCategory: e.target.value })}
                      placeholder="Ej: Electrónica, Ropa, Alimentos"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="seller-phone">Teléfono</Label>
                      <Input
                        id="seller-phone"
                        type="tel"
                        value={sellerData.phone}
                        onChange={(e) => setSellerData({ ...sellerData, phone: e.target.value })}
                        placeholder="+595 123 456 789"
                      />
                    </div>
                    <div>
                      <Label htmlFor="seller-email">Email</Label>
                      <Input
                        id="seller-email"
                        type="email"
                        value={sellerData.email}
                        onChange={(e) => setSellerData({ ...sellerData, email: e.target.value })}
                        placeholder="contacto@mitienda.com"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="seller-address">Dirección</Label>
                    <Input
                      id="seller-address"
                      value={sellerData.address}
                      onChange={(e) => setSellerData({ ...sellerData, address: e.target.value })}
                      placeholder="Calle Principal 123"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="seller-city">Ciudad</Label>
                      <Input
                        id="seller-city"
                        value={sellerData.city}
                        onChange={(e) => setSellerData({ ...sellerData, city: e.target.value })}
                        placeholder="Asunción"
                      />
                    </div>
                    <div>
                      <Label htmlFor="seller-country">País</Label>
                      <Input
                        id="seller-country"
                        value={sellerData.country}
                        onChange={(e) => setSellerData({ ...sellerData, country: e.target.value })}
                        placeholder="Paraguay"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="seller-website">Sitio Web (opcional)</Label>
                    <Input
                      id="seller-website"
                      type="url"
                      value={sellerData.website}
                      onChange={(e) => setSellerData({ ...sellerData, website: e.target.value })}
                      placeholder="https://mitienda.com"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={registerSellerMutation.isPending || !sellerData.businessName}
                  >
                    {registerSellerMutation.isPending ? "Creando perfil..." : "Crear Perfil"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
