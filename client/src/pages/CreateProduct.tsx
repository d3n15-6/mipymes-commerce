import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Check, Image as ImageIcon, Loader2, Package, Save } from "lucide-react";

type ProductForm = {
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  price: string;
  stock: string;
  imageUrl: string;
  isActive: boolean;
};

const emptyForm: ProductForm = {
  name: "",
  sku: "",
  description: "",
  categoryId: "",
  price: "",
  stock: "0",
  imageUrl: "",
  isActive: true,
};

export default function CreateProduct() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const enabled = user?.role === "seller";
  const categoriesQuery = trpc.products.getCategoriesForSeller.useQuery();
  const createProduct = trpc.products.create.useMutation({
    onSuccess: () => {
      toast.success("Producto creado correctamente");
      navigate("/seller-dashboard");
    },
    onError: error => toast.error(error.message),
  });
  const [form, setForm] = useState<ProductForm>(emptyForm);

  const categories = categoriesQuery.data ?? [];

  useEffect(() => {
    if (!form.categoryId && categories[0]) {
      setForm(current => ({ ...current, categoryId: String(categories[0].id) }));
    }
  }, [categories, form.categoryId]);

  const setField = <K extends keyof ProductForm>(field: K, value: ProductForm[K]) => {
    setForm(current => ({ ...current, [field]: value }));
  };

  const saveProduct = async () => {
    const name = form.name.trim();
    const sku = form.sku.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!name) return toast.error("Ingresa el nombre del producto");
    if (!form.categoryId) return toast.error("Selecciona una categoría");
    if (!Number.isFinite(price) || price <= 0) return toast.error("Ingresa un precio válido mayor a cero");
    if (!Number.isInteger(stock) || stock < 0) return toast.error("El stock debe ser un número entero igual o mayor a cero");
    if (form.imageUrl.trim() && !isValidUrl(form.imageUrl.trim())) return toast.error("La imagen debe utilizar una URL válida");

    await createProduct.mutateAsync({
      name,
      sku,
      description: form.description.trim(),
      categoryId: Number(form.categoryId),
      price,
      stock,
      imageUrl: form.imageUrl.trim(),
      isActive: form.isActive,
    });
  };

  if (authLoading || (enabled && categoriesQuery.isLoading)) {
    return <><Navbar /><main className="mx-auto max-w-5xl px-4 py-20 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-600" /><p className="mt-3 text-slate-600">Preparando el formulario...</p></main><Footer /></>;
  }

  if (!user || user.role !== "seller") {
    return <><Navbar /><main className="mx-auto max-w-5xl px-4 py-20 text-center"><h1 className="text-2xl font-bold">Acceso exclusivo para vendedores</h1><p className="mt-2 text-slate-600">Inicia sesión con una cuenta de vendedor para crear productos.</p><Link href="/seller-dashboard"><a className="mt-6 inline-block"><Button>Volver al panel</Button></a></Link></main><Footer /></>;
  }

  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="mx-auto max-w-5xl px-4 py-8">
    <Link href="/seller-dashboard"><a className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-700"><ArrowLeft className="h-4 w-4" />Volver al panel de vendedor</a></Link>
    <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Catálogo</p><h1 className="mt-1 text-3xl font-bold">Crear producto</h1><p className="mt-2 text-slate-600">Publica un producto con la información esencial para comenzar a vender.</p></div>

    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader><CardTitle>Información del producto</CardTitle><CardDescription>Completa los datos comerciales básicos. Podrás ampliar la información más adelante.</CardDescription></CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2"><label htmlFor="product-name" className="text-sm font-medium">Nombre del producto <span className="text-red-500">*</span></label><Input id="product-name" placeholder="Ej. Mate térmico de acero" value={form.name} onChange={event => setField("name", event.target.value)} maxLength={255} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="product-sku" className="text-sm font-medium">SKU o código interno</label><Input id="product-sku" placeholder="Ej. MAT-001" value={form.sku} onChange={event => setField("sku", event.target.value)} maxLength={100} /><p className="text-xs text-slate-500">Te ayuda a identificar y buscar el producto.</p></div><div className="space-y-2"><label htmlFor="product-category" className="text-sm font-medium">Categoría <span className="text-red-500">*</span></label><select id="product-category" className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.categoryId} onChange={event => setField("categoryId", event.target.value)}><option value="">Selecciona una categoría</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div></div>
          <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="product-price" className="text-sm font-medium">Precio de venta (₲) <span className="text-red-500">*</span></label><Input id="product-price" type="number" min="1" step="1" placeholder="0" value={form.price} onChange={event => setField("price", event.target.value)} /></div><div className="space-y-2"><label htmlFor="product-stock" className="text-sm font-medium">Stock disponible <span className="text-red-500">*</span></label><Input id="product-stock" type="number" min="0" step="1" placeholder="0" value={form.stock} onChange={event => setField("stock", event.target.value)} /></div></div>
          <div className="space-y-2"><label htmlFor="product-description" className="text-sm font-medium">Descripción</label><textarea id="product-description" rows={4} maxLength={2000} className="w-full rounded-lg border px-3 py-2 text-sm" placeholder="Describe el producto: materiales, tamaño, uso..." value={form.description} onChange={event => setField("description", event.target.value)} /></div>
          <div className="space-y-2"><label htmlFor="product-image" className="text-sm font-medium">Imagen del producto</label><Input id="product-image" type="url" placeholder="https://ejemplo.com/imagen.jpg" value={form.imageUrl} onChange={event => setField("imageUrl", event.target.value)} /><p className="text-xs text-slate-500">Usa una URL pública de imagen. La carga de archivos se puede agregar después.</p></div>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4"><input type="checkbox" className="mt-1 h-4 w-4 accent-emerald-600" checked={form.isActive} onChange={event => setField("isActive", event.target.checked)} /><span><span className="block text-sm font-medium">Publicar inmediatamente</span><span className="block text-xs text-slate-500">El producto aparecerá visible en tu catálogo al guardarlo.</span></span></label>
          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end"><Link href="/seller-dashboard"><a><Button type="button" variant="outline" className="w-full sm:w-auto">Cancelar</Button></a></Link><Button type="button" className="w-full bg-emerald-600 hover:bg-emerald-700 sm:w-auto" disabled={createProduct.isPending || categories.length === 0} onClick={() => void saveProduct()}>{createProduct.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Guardar producto</Button></div>
        </CardContent>
      </Card>

      <div className="space-y-6"><Card><CardHeader><CardTitle className="text-base">Vista previa</CardTitle><CardDescription>Así se verá la imagen en el catálogo.</CardDescription></CardHeader><CardContent><div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-slate-100">{form.imageUrl && isValidUrl(form.imageUrl) ? <img src={form.imageUrl} alt="Vista previa del producto" className="h-full w-full object-cover" /> : <div className="text-center text-slate-400"><ImageIcon className="mx-auto h-10 w-10" /><p className="mt-2 text-sm">Sin imagen</p></div>}</div><p className="mt-4 line-clamp-2 font-medium">{form.name || "Nombre del producto"}</p><p className="mt-1 font-bold text-emerald-700">{form.price && Number.isFinite(Number(form.price)) ? `₲${Number(form.price).toLocaleString("es-PY")}` : "₲0"}</p></CardContent></Card><Card><CardContent className="flex gap-3 p-5"><Package className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /><div><p className="font-medium">Publicación simple</p><p className="mt-1 text-sm text-slate-600">En esta primera versión solo se solicita la información necesaria para vender.</p></div></CardContent></Card></div>
    </div>
  </main><Footer /></div>;
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
