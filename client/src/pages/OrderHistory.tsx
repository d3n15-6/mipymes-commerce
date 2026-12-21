import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Package, CheckCircle, XCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function OrderHistory() {
  const { user } = useAuth();
  const { data: orders = [], isLoading } = trpc.orders.getByBuyer.useQuery(undefined, {
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-4">Inicia Sesión para Continuar</h1>
          <p className="text-slate-600 mb-8">Necesitas estar autenticado para ver tu historial de órdenes</p>
        </div>
        <Footer />
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'delivered':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'confirmed':
      case 'preparing':
      case 'shipped':
        return <Package className="h-5 w-5 text-blue-600" />;
      default:
        return <Package className="h-5 w-5 text-slate-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
      case 'delivered':
        return <Badge className="bg-green-100 text-green-800">Completada</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">Cancelada</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pendiente</Badge>;
      case 'confirmed':
        return <Badge className="bg-blue-100 text-blue-800">Confirmada</Badge>;
      case 'preparing':
        return <Badge className="bg-indigo-100 text-indigo-800">Preparando</Badge>;
      case 'shipped':
        return <Badge className="bg-purple-100 text-purple-800">En camino</Badge>;
      case 'refunded':
        return <Badge className="bg-blue-100 text-blue-800">Reembolsada</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Mis Órdenes</h1>
          <p className="text-slate-600">
            Historial de tus compras y estado de cada orden
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay órdenes</h3>
              <p className="text-slate-600 mb-6">Aún no has realizado ninguna compra</p>
              <Button>Explorar Catálogo</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order: any) => (
              <Card key={order.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Orden #{order.id}</CardTitle>
                      <CardDescription>
                        {format(new Date(order.createdAt), "dd 'de' MMMM 'de' yyyy", { locale: es })}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(order.status)}
                      {getStatusBadge(order.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-slate-600">Total</p>
                      <p className="text-lg font-bold text-blue-600">
                        ₲{(order.totalAmount / 1000).toFixed(0)}k
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Envío</p>
                      <p className="text-lg font-semibold">
                        ₲{(order.shipping / 1000).toFixed(0)}k
                      </p>
                    </div>
                    {order.discount > 0 && (
                      <div>
                        <p className="text-sm text-slate-600">Descuento</p>
                        <p className="text-lg font-semibold text-green-600">
                          -₲{(order.discount / 1000).toFixed(0)}k
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-slate-600">Vendedor ID</p>
                      <p className="text-lg font-semibold">#{order.sellerId}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t flex gap-2">
                    <Button variant="outline" size="sm">
                      Ver Detalles
                    </Button>
                    {order.status === 'completed' && (
                      <Button variant="outline" size="sm">
                        Dejar Reseña
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
