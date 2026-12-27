import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FolderPlus, Loader2, Pencil, Save, Tag, X } from "lucide-react";

type CategoryForm = { name: string; description: string };

export default function SellerCategories() {
  const utils = trpc.useUtils();
  const categoriesQuery = trpc.products.getCategoriesForSeller.useQuery();
  const createCategory = trpc.products.createCategory.useMutation({
    onSuccess: async () => {
      await utils.products.getCategoriesForSeller.invalidate();
      toast.success("Categoría creada correctamente");
      setForm({ name: "", description: "" });
    },
    onError: error => toast.error(error.message),
  });
  const updateCategory = trpc.products.updateCategory.useMutation({
    onSuccess: async () => {
      await utils.products.getCategoriesForSeller.invalidate();
      toast.success("Categoría actualizada correctamente");
      setEditingId(null);
    },
    onError: error => toast.error(error.message),
  });
  const [form, setForm] = useState<CategoryForm>({ name: "", description: "" });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingForm, setEditingForm] = useState<CategoryForm>({ name: "", description: "" });
  const categories = categoriesQuery.data ?? [];

  const saveCategory = () => {
    const name = form.name.trim();
    if (!name) return toast.error("Ingresa el nombre de la categoría");
    createCategory.mutate({ name, description: form.description.trim() || undefined });
  };

  const startEditing = (category: { id: number; name: string; description: string | null }) => {
    setEditingId(category.id);
    setEditingForm({ name: category.name, description: category.description ?? "" });
  };

  const saveEditedCategory = () => {
    if (editingId === null) return;
    const name = editingForm.name.trim();
    if (!name) return toast.error("Ingresa el nombre de la categoría");
    updateCategory.mutate({ id: editingId, name, description: editingForm.description.trim() || undefined });
  };

  return <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
    <Card><CardHeader><CardTitle className="flex items-center gap-2"><FolderPlus className="h-5 w-5 text-emerald-600" />Nueva categoría</CardTitle><CardDescription>Organiza los productos de tu tienda con categorías propias.</CardDescription></CardHeader><CardContent className="space-y-4"><div className="space-y-2"><label htmlFor="seller-category-name" className="text-sm font-medium">Nombre <span className="text-red-500">*</span></label><Input id="seller-category-name" placeholder="Ej. Accesorios" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} maxLength={100} /></div><div className="space-y-2"><label htmlFor="seller-category-description" className="text-sm font-medium">Descripción breve</label><textarea id="seller-category-description" className="min-h-24 w-full rounded-md border px-3 py-2 text-sm" placeholder="Opcional" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} maxLength={500} /></div><Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createCategory.isPending} onClick={saveCategory}>{createCategory.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FolderPlus className="mr-2 h-4 w-4" />}Crear categoría</Button></CardContent></Card>
    <Card><CardHeader><CardTitle>Categorías disponibles</CardTitle><CardDescription>Incluye categorías generales del marketplace y las propias de tu tienda.</CardDescription></CardHeader><CardContent>{categoriesQuery.isLoading ? <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin" /> : categoriesQuery.isError ? <p className="rounded-lg bg-red-50 p-4 text-red-700">No se pudieron cargar las categorías.</p> : categories.length === 0 ? <p className="py-10 text-center text-slate-500">Todavía no hay categorías disponibles.</p> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{categories.map(category => {
      const isOwnCategory = category.sellerId !== null;
      const isEditing = editingId === category.id;
      return <div key={category.id} className="rounded-xl border p-4"><div className="flex items-start gap-3"><div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Tag className="h-4 w-4" /></div><div className="min-w-0 flex-1">{isEditing ? <div className="min-w-0 space-y-2"><Input className="w-full" value={editingForm.name} onChange={event => setEditingForm({ ...editingForm, name: event.target.value })} maxLength={100} aria-label="Nombre de categoría" /><textarea className="min-h-20 w-full rounded-md border px-3 py-2 text-sm" value={editingForm.description} onChange={event => setEditingForm({ ...editingForm, description: event.target.value })} maxLength={500} aria-label="Descripción de categoría" /><div className="flex w-full flex-wrap gap-2"><Button size="sm" disabled={updateCategory.isPending} onClick={saveEditedCategory}>{updateCategory.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}Guardar</Button><Button size="sm" variant="outline" disabled={updateCategory.isPending} onClick={() => setEditingId(null)}><X className="mr-1 h-4 w-4" />Cancelar</Button></div></div> : <><div className="flex items-center gap-2"><p className="font-medium">{category.name}</p>{isOwnCategory && <button type="button" className="rounded p-1 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700" aria-label={`Editar categoría ${category.name}`} title="Editar categoría" onClick={() => startEditing(category)}><Pencil className="h-4 w-4" /></button>}</div><p className="mt-1 line-clamp-2 text-sm text-slate-500">{category.description || "Sin descripción"}</p><span className="mt-3 inline-block rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">{isOwnCategory ? "Propia de tu tienda" : "Marketplace"}</span></>}</div></div></div>;
    })}</div>}</CardContent></Card>
  </div>;
}
