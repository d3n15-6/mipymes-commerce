import { useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const emptyForm = { name: "", description: "", icon: "" };
type CategoryForm = typeof emptyForm;

type Category = {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  productCount: number;
};

export default function CategoryAdmin() {
  const utils = trpc.useUtils();
  const categoriesQuery = trpc.admin.categories.useQuery();
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const categories = (categoriesQuery.data ?? []) as Category[];
  const refresh = async () => { await utils.admin.categories.invalidate(); };
  const create = trpc.admin.createCategory.useMutation({
    onSuccess: async () => { setForm(emptyForm); await refresh(); toast.success("Categoría global creada"); },
    onError: error => toast.error(error.message),
  });
  const update = trpc.admin.updateCategory.useMutation({
    onSuccess: async () => { setForm(emptyForm); setEditingId(null); await refresh(); toast.success("Categoría global actualizada"); },
    onError: error => toast.error(error.message),
  });
  const remove = trpc.admin.deleteCategory.useMutation({
    onSuccess: async () => { await refresh(); toast.success("Categoría eliminada"); },
    onError: error => toast.error(error.message),
  });
  const pending = create.isPending || update.isPending;
  const submit = () => {
    const input = { name: form.name.trim(), description: form.description.trim() || undefined, icon: form.icon.trim() || undefined };
    if (input.name.length < 2) return;
    if (editingId === null) create.mutate(input);
    else update.mutate({ ...input, id: editingId });
  };
  const edit = (category: Category) => { setEditingId(category.id); setForm({ name: category.name, description: category.description ?? "", icon: category.icon ?? "" }); };
  const cancel = () => { setEditingId(null); setForm(emptyForm); };

  return <Card>
    <CardHeader><CardTitle className="flex items-center gap-2"><Tags className="h-5 w-5 text-blue-600" />Categorías del marketplace</CardTitle><p className="text-sm text-slate-500">Administra las categorías globales disponibles para todas las tiendas. Las categorías con productos no se pueden eliminar.</p></CardHeader>
    <CardContent className="space-y-5">
      <div className="grid gap-2 rounded-lg bg-slate-50 p-4 md:grid-cols-[1fr_1.5fr_160px_auto]">
        <Input placeholder="Nombre de categoría" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
        <Input placeholder="Descripción (opcional)" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} />
        <Input placeholder="Icono (opcional)" value={form.icon} onChange={event => setForm({ ...form, icon: event.target.value })} />
        <div className="flex gap-2"><Button disabled={pending || form.name.trim().length < 2} onClick={submit}>{editingId === null ? <Plus className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}{editingId === null ? "Agregar" : "Guardar"}</Button>{editingId !== null && <Button type="button" variant="outline" onClick={cancel}>Cancelar</Button>}</div>
      </div>
      {categoriesQuery.isLoading ? <p className="text-sm text-slate-500">Cargando categorías…</p> : categoriesQuery.isError ? <p className="text-sm text-red-600">No se pudieron cargar las categorías.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-sm"><thead className="border-b text-left text-slate-500"><tr><th className="p-3">Categoría</th><th className="p-3">Descripción</th><th className="p-3">Productos</th><th className="p-3 text-right">Acciones</th></tr></thead><tbody className="divide-y">{categories.map(category => <tr key={category.id}><td className="p-3"><div className="flex items-center gap-2"><span className="text-slate-400">{category.icon || "•"}</span><span className="font-medium">{category.name}</span></div></td><td className="p-3 text-slate-600">{category.description || "Sin descripción"}</td><td className="p-3">{Number(category.productCount || 0)}</td><td className="p-3 text-right"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => edit(category)} aria-label={`Editar ${category.name}`}><Pencil className="h-4 w-4" /></Button><Button size="sm" variant="outline" disabled={Number(category.productCount || 0) > 0 || remove.isPending} onClick={() => remove.mutate({ id: category.id })} aria-label={`Eliminar ${category.name}`}><Trash2 className="h-4 w-4" /></Button></div></td></tr>)}</tbody></table>{categories.length === 0 && <p className="p-5 text-sm text-slate-500">Aún no hay categorías globales.</p>}</div>}
    </CardContent>
  </Card>;
}
