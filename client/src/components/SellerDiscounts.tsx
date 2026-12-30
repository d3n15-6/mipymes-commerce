import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useDebounced } from "@/lib/useDebounced";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatGs } from "@/components/ProductCard";
import { discountedPrice, type DiscountType } from "@shared/discounts";

const when = (date: Date) => new Date(date).toLocaleString("es-PY", { timeZone: "America/Asuncion", dateStyle: "short", timeStyle: "short" });
const empty = { productId: 0, type: "percent" as DiscountType, value: "", startsAt: "", endsAt: "" };

export default function SellerDiscounts() {
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(empty);
  const term = useDebounced(search);
  const products = trpc.products.listMine.useQuery({ search: term, pageSize: 100 });
  const discounts = trpc.discounts.list.useQuery();
  const options = { onSuccess: () => { utils.discounts.list.invalidate(); }, onError: (error: { message: string }) => { toast.error(error.message); } };
  const create = trpc.discounts.create.useMutation({ ...options, onSuccess: () => { toast.success("Descuento creado"); setForm(empty); utils.discounts.list.invalidate(); } });
  const setPaused = trpc.discounts.setPaused.useMutation(options);
  const remove = trpc.discounts.remove.useMutation(options);
  const selected = products.data?.items.find(product => product.id === form.productId);
  const value = Number(form.value);

  const save = () => {
    if (!selected || !Number.isInteger(value) || value <= 0 || !form.startsAt || !form.endsAt) return toast.error("Completa producto, valor y fechas");
    create.mutate({ productId: selected.id, type: form.type, value, startsAt: new Date(form.startsAt).toISOString(), endsAt: new Date(form.endsAt).toISOString() });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Nuevo descuento</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Input placeholder="Buscar producto" value={search} onChange={event => setSearch(event.target.value)} />
          <select aria-label="Producto" className="rounded-md border px-3 py-2" value={form.productId} onChange={event => setForm({ ...form, productId: Number(event.target.value) })}>
            <option value={0}>Elige un producto</option>
            {products.data?.items.map(product => <option key={product.id} value={product.id}>{product.name} — {formatGs(product.price)}</option>)}
          </select>
          <select aria-label="Tipo de descuento" className="rounded-md border px-3 py-2" value={form.type} onChange={event => setForm({ ...form, type: event.target.value as DiscountType })}>
            <option value="percent">Porcentaje (%)</option>
            <option value="fixed">Monto fijo (₲)</option>
          </select>
          <Input type="number" min={1} aria-label="Valor" placeholder="Valor" value={form.value} onChange={event => setForm({ ...form, value: event.target.value })} />
          <label className="text-sm">Empieza<Input type="datetime-local" value={form.startsAt} onChange={event => setForm({ ...form, startsAt: event.target.value })} /></label>
          <label className="text-sm">Termina<Input type="datetime-local" value={form.endsAt} onChange={event => setForm({ ...form, endsAt: event.target.value })} /></label>
          {selected && value > 0 && <p className="text-sm sm:col-span-2">Precio con descuento: <strong>{formatGs(discountedPrice(selected.price, form.type, value))}</strong></p>}
          <Button className="sm:col-span-2" disabled={create.isPending} onClick={save}>Guardar descuento</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Mis descuentos</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {discounts.data?.length === 0 && <p className="text-slate-600">Todavía no hay descuentos.</p>}
          {discounts.data?.map(discount => {
            const now = Date.now();
            const state = new Date(discount.endsAt).getTime() <= now ? "Finalizado" : discount.isPaused ? "Pausado" : new Date(discount.startsAt).getTime() > now ? "Programado" : "Activo";
            return (
              <div key={discount.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
                <div>
                  <p className="font-semibold">{discount.productName} · {state}</p>
                  <p className="text-sm text-slate-600">{discount.type === "percent" ? `${discount.value} %` : formatGs(discount.value)} de descuento · {when(discount.startsAt)} a {when(discount.endsAt)}</p>
                </div>
                <div className="flex gap-2">
                  {state !== "Finalizado" && <Button variant="outline" size="sm" onClick={() => setPaused.mutate({ id: discount.id, paused: !discount.isPaused })}>{discount.isPaused ? "Reanudar" : "Pausar"}</Button>}
                  <Button variant="outline" size="sm" onClick={() => remove.mutate({ id: discount.id })}>Eliminar</Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
