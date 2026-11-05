import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";

const statusLabels: Record<string, string> = {
  pending: "Pendientes",
  completed: "Completadas",
  cancelled: "Canceladas",
  refunded: "Reembolsadas",
};

const statusColors: Record<string, string> = {
  pending: "#f59e0b",
  completed: "#10b981",
  cancelled: "#ef4444",
  refunded: "#8b5cf6",
};

const formatGuaranies = (value: number) => `₲${Math.round(value).toLocaleString("es-PY")}`;

export default function SellerAnalytics() {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const { data, isLoading, isError } = trpc.analytics.seller.useQuery({ days });

  const chartData = useMemo(
    () => (data?.trend ?? []).map(point => ({ ...point, label: point.date.slice(5) })),
    [data?.trend],
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-xl" />)}</div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return <Card><CardContent className="py-12 text-center text-slate-600">No pudimos cargar tus estadísticas. Intenta nuevamente.</CardContent></Card>;
  }

  const { summary } = data;
  const totalStatusOrders = data.statuses.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Análisis de ventas</h2>
          <p className="text-slate-600">Entiende el rendimiento de tu tienda y toma mejores decisiones.</p>
        </div>
        <div className="flex gap-2" aria-label="Período de análisis">
          {[7, 30, 90].map(period => (
            <Button key={period} size="sm" variant={days === period ? "default" : "outline"} onClick={() => setDays(period as 7 | 30 | 90)}>
              {period} días
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Ingresos netos" value={formatGuaranies(summary.revenue)} icon={<TrendingUp className="h-5 w-5" />} accent="text-emerald-600 bg-emerald-50" />
        <MetricCard label="Órdenes" value={summary.orders.toLocaleString("es-PY")} icon={<ShoppingCart className="h-5 w-5" />} accent="text-blue-600 bg-blue-50" />
        <MetricCard label="Ticket promedio" value={formatGuaranies(summary.averageOrderValue)} icon={<BarChart3 className="h-5 w-5" />} accent="text-violet-600 bg-violet-50" />
        <MetricCard label="Unidades vendidas" value={summary.productsSold.toLocaleString("es-PY")} icon={<Package className="h-5 w-5" />} accent="text-amber-600 bg-amber-50" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Ingresos y órdenes</CardTitle><CardDescription>Actividad diaria de los últimos {days} días</CardDescription></CardHeader>
          <CardContent>
            {chartData.length === 0 ? <EmptyChart message="Todavía no hay ventas en este período." /> : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ left: 8, right: 8, top: 8 }}>
                    <defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.28} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} tickFormatter={value => `${Math.round(value / 1000)}k`} />
                    <Tooltip formatter={(value: number, name: string) => [name === "revenue" ? formatGuaranies(value) : value, name === "revenue" ? "Ingresos" : "Órdenes"]} />
                    <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5} fill="url(#revenueFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Estado de órdenes</CardTitle><CardDescription>{totalStatusOrders} órdenes en el período</CardDescription></CardHeader>
          <CardContent>
            {data.statuses.length === 0 ? <EmptyChart message="Sin órdenes para mostrar." /> : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.statuses} dataKey="count" nameKey="status" innerRadius={62} outerRadius={90} paddingAngle={3}>
                      {data.statuses.map(item => <Cell key={item.status} fill={statusColors[item.status] ?? "#94a3b8"} />)}
                    </Pie>
                    <Tooltip formatter={(value: number, name: string) => [value, statusLabels[name] ?? name]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 text-sm">
              {data.statuses.map(item => <div key={item.status} className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: statusColors[item.status] ?? "#94a3b8" }} />{statusLabels[item.status] ?? item.status}</span><strong>{item.count}</strong></div>)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Productos destacados</CardTitle><CardDescription>Los productos que más ingresos generaron en el período seleccionado</CardDescription></CardHeader>
        <CardContent>
          {data.topProducts.length === 0 ? <EmptyChart message="Aún no hay productos vendidos en este período." /> : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topProducts} layout="vertical" margin={{ left: 12, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={140} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => formatGuaranies(value)} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[0, 5, 5, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ label, value, icon, accent }: { label: string; value: string; icon: React.ReactNode; accent: string }) {
  return <Card><CardContent className="flex items-center justify-between pt-6"><div><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div><div className={`rounded-xl p-3 ${accent}`}>{icon}</div></CardContent></Card>;
}

function EmptyChart({ message }: { message: string }) {
  return <div className="flex h-56 items-center justify-center text-center text-sm text-slate-500">{message}</div>;
}
