import { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import Pager from "@/components/Pager";
import { useDebounced } from "@/lib/useDebounced";
import { AlertTriangle, Loader2, Package, RefreshCw, Search } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const money = (value: number) => `₲${Number(value || 0).toLocaleString("es-PY")}`;
type Reservation = { id: number; orderId: number; productName: string; quantity: number; status: string };

export default function InventoryManagement() {
  const utils = trpc.useUtils();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [reservationPage, setReservationPage] = useState(1);
  const [productSearch, setProductSearch] = useState("");
  const search = useDebounced(productSearch);
  const inventory = trpc.inventory.overview.useQuery({ page, pageSize, search: search || undefined }, { placeholderData: keepPreviousData });
  const summary = trpc.inventory.summary.useQuery();
  const reservations = trpc.inventory.reservations.useQuery({ page: reservationPage, pageSize: 10 }, { placeholderData: keepPreviousData });
  const adjust = trpc.inventory.adjust.useMutation({
    onSuccess: () => { utils.inventory.overview.invalidate(); utils.inventory.summary.invalidate(); utils.inventory.reservations.invalidate(); },
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const filteredProducts = inventory.data?.items ?? [];
  const activeReservations = (reservations.data?.items ?? []) as Reservation[];

  const submitAdjustment = async () => {
    const parsed = Number(quantity);
    if (!selected || !Number.isInteger(parsed) || parsed === 0 || reason.trim().length < 3) return;
    await adjust.mutateAsync({ productId: selected, quantity: parsed, reason, operationKey: `manual:${selected}:${Date.now()}` });
    setSelected(null); setQuantity(""); setReason("");
  };

  return <div className="space-y-6">
    <div className="grid gap-4 md:grid-cols-3">
      <Stat title="SKUs administrados" value={summary.data?.skus ?? 0} icon={<Package className="h-8 w-8 text-blue-600" />} />
      <Stat title="Stock bajo" value={summary.data?.lowStock ?? 0} icon={<AlertTriangle className="h-8 w-8 text-amber-600" />} />
      <Stat title="Reservas activas" value={summary.data?.activeReservations ?? 0} icon={<RefreshCw className="h-8 w-8 text-purple-600" />} />
    </div>
    <Card>
      <CardHeader>
        <CardTitle>Inventario actual</CardTitle>
        <CardDescription>Stock físico, reservas activas y alertas por producto.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative mb-4 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Buscar nombre o SKU"
            aria-label="Buscar productos del inventario por nombre o SKU"
            value={productSearch}
            onChange={event => { setProductSearch(event.target.value); setPage(1); }}
          />
        </div>
        {inventory.isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : inventory.isError ? <p className="text-red-600">No se pudo cargar el inventario.</p> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-3">Producto</th><th className="p-3">SKU</th><th className="p-3">Stock</th><th className="p-3">Reservado</th><th className="p-3">Disponible</th><th className="p-3">Estado</th><th className="p-3">Acción</th></tr></thead><tbody>{filteredProducts.length === 0 ? <tr><td colSpan={7} className="p-6 text-center text-slate-500">{!search && (inventory.data?.total ?? 0) === 0 ? "No hay productos en el inventario." : "No hay productos que coincidan con la búsqueda."}</td></tr> : filteredProducts.map(product => { const stock = Number(product.stock ?? 0); const reserved = Number(product.reserved ?? 0); const isLow = stock <= Number(product.lowStockThreshold ?? 5); return <tr key={product.id} className="border-b"><td className="p-3 font-medium">{product.name}</td><td className="p-3 text-slate-600">{product.sku || "—"}</td><td className="p-3">{stock}</td><td className="p-3">{reserved}</td><td className="p-3">{stock}</td><td className="p-3">{isLow ? <span className="rounded bg-amber-100 px-2 py-1 text-amber-800">Stock bajo</span> : <span className="rounded bg-green-100 px-2 py-1 text-green-800">Normal</span>}</td><td className="p-3"><Button size="sm" variant="outline" onClick={() => setSelected(product.id)}>Ajustar</Button></td></tr>; })}</tbody></table></div>}
        {inventory.data && <Pager page={inventory.data.page} pageCount={inventory.data.pageCount} total={inventory.data.total} pageSize={inventory.data.pageSize} noun="productos" busy={inventory.isFetching} onPage={setPage} onPageSize={size => { setPageSize(size); setPage(1); }} />}
      </CardContent>
    </Card>
    {selected !== null && <Card><CardHeader><CardTitle>Ajuste manual</CardTitle><CardDescription>Usa una cantidad positiva para ingresar stock o negativa para corregir una salida. Cada ajuste queda en el ledger.</CardDescription></CardHeader><CardContent className="grid gap-3 md:grid-cols-[1fr_1fr_2fr_auto]"><Input type="number" placeholder="Cantidad (+/-)" value={quantity} onChange={event => setQuantity(event.target.value)} /><Input placeholder="Motivo del ajuste" value={reason} onChange={event => setReason(event.target.value)} /><div className="flex items-center text-sm text-slate-600">El saldo nunca puede quedar por debajo de cero.</div><div className="flex gap-2"><Button variant="outline" onClick={() => setSelected(null)}>Cancelar</Button><Button disabled={adjust.isPending} onClick={submitAdjustment}>{adjust.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Aplicar</Button></div></CardContent></Card>}
    <Card><CardHeader><CardTitle>Reservas recientes</CardTitle><CardDescription>Órdenes que mantienen unidades asociadas mientras siguen activas.</CardDescription></CardHeader><CardContent>{reservations.isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin" /> : activeReservations.length === 0 ? <p className="text-slate-600">No hay reservas activas.</p> : <div className="space-y-2">{activeReservations.map(row => <div key={row.id} className="flex flex-wrap justify-between gap-2 rounded border p-3 text-sm"><span>{row.productName} · {row.quantity} unidad(es)</span><span className="text-slate-600">Orden #{row.orderId}</span></div>)}</div>}
      {reservations.data && <Pager page={reservations.data.page} pageCount={reservations.data.pageCount} total={reservations.data.total} pageSize={reservations.data.pageSize} noun="reservas" busy={reservations.isFetching} onPage={setReservationPage} />}</CardContent></Card>
  </div>;
}

function Stat({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) { return <Card><CardContent className="flex items-center justify-between pt-6"><div><p className="text-sm text-slate-600">{title}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>{icon}</CardContent></Card>; }
