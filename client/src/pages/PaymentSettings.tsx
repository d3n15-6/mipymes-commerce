import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle, Lock } from "lucide-react";
import { toast } from "sonner";

export default function PaymentSettings() {
  const { user } = useAuth();
  const [gateway, setGateway] = useState("pagopar");
  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: paymentConfig } = trpc.payments.getConfig.useQuery(undefined, {
    enabled: !!user && user.role === 'seller',
  });

  const saveConfigMutation = trpc.payments.saveConfig.useMutation();

  const handleSaveConfig = async () => {
    if (!publicKey || (!privateKey && !paymentConfig?.hasPrivateKey)) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    setIsLoading(true);
    try {
      await saveConfigMutation.mutateAsync({
        gateway,
        publicKey,
        privateKey: privateKey || undefined,
      });
      toast.success("Configuración de pagos guardada exitosamente");
      setPublicKey("");
      setPrivateKey("");
    } catch (error) {
      toast.error("Error al guardar la configuración");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-4">Acceso Denegado</h1>
          <p className="text-slate-600">Solo los vendedores pueden acceder a esta página.</p>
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
          <h1 className="text-4xl font-bold mb-2">Configuración de Pagos</h1>
          <p className="text-slate-600">
            Configura tus credenciales de pasarelas de pago para recibir pagos de tus clientes
          </p>
        </div>

        <Tabs defaultValue="pagopar" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pagopar">PagoPar</TabsTrigger>
            <TabsTrigger value="stripe" disabled>
              Stripe (Próximamente)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pagopar">
            <Card>
              <CardHeader>
                <CardTitle>Configurar PagoPar</CardTitle>
                <CardDescription>
                  Ingresa tus credenciales de PagoPar para procesar pagos locales en Paraguay
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {paymentConfig && paymentConfig.gateway === 'pagopar' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-green-900">Configuración Activa</p>
                      <p className="text-sm text-green-700">Tus credenciales de PagoPar están configuradas y activas</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="publicKey">Clave Pública (Public Key)</Label>
                  <Input
                    id="publicKey"
                    placeholder="Ingresa tu clave pública de PagoPar"
                    value={publicKey}
                    onChange={(e) => setPublicKey(e.target.value)}
                    type="password"
                  />
                  <p className="text-xs text-slate-500">
                    Obtén esta clave desde tu panel de PagoPar en "Integrar con mi sitio web"
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="privateKey">Clave Privada (Private Key)</Label>
                  <Input
                    id="privateKey"
                    placeholder={paymentConfig?.hasPrivateKey ? "Clave privada guardada (déjala vacía para conservarla)" : "Ingresa tu clave privada de PagoPar"}
                    value={privateKey}
                    onChange={(e) => setPrivateKey(e.target.value)}
                    type="password"
                  />
                  <p className="text-xs text-slate-500">
                    Esta clave se encripta y se almacena de forma segura
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">
                    <strong>¿Cómo obtener mis credenciales?</strong>
                  </p>
                  <ol className="text-sm text-blue-800 mt-2 space-y-1 list-decimal list-inside">
                    <li>Inicia sesión en tu cuenta de PagoPar</li>
                    <li>Ve a "Integrar con mi sitio web"</li>
                    <li>Copia tu clave pública y privada</li>
                    <li>Pégalas aquí y guarda</li>
                  </ol>
                </div>

                <Button
                  onClick={handleSaveConfig}
                  disabled={isLoading || !publicKey || (!privateKey && !paymentConfig?.hasPrivateKey)}
                  size="lg"
                  className="w-full"
                >
                  {isLoading ? "Guardando..." : "Guardar Configuración"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stripe">
            <Card>
              <CardHeader>
                <CardTitle>Stripe (Próximamente)</CardTitle>
                <CardDescription>
                  La integración con Stripe estará disponible pronto
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Lock className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600">Esta opción estará disponible próximamente</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}
