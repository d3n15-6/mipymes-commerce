import { useEffect, useState } from "react";
import { useSearchParams } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Catalog() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [categoryId, setCategoryId] = useState(params.get("category") ?? "");
  const [onlyOffers, setOnlyOffers] = useState(params.get("ofertas") === "1");
  // el menú de categorías cambia la dirección sin recargar la página
  useEffect(() => { setCategoryId(params.get("category") ?? ""); setSearch(params.get("q") ?? ""); setOnlyOffers(params.get("ofertas") === "1"); }, [params]);
  const [sort, setSort] = useState("");
  const { data: products = [], isLoading, isError } = trpc.products.list.useQuery();
  const { data: categories = [] } = trpc.products.getCategories.useQuery();

  const term = search.trim().toLowerCase();
  const visible = products.filter(p =>
    (!onlyOffers || p.originalPrice !== undefined) &&
    (!term || p.name.toLowerCase().includes(term) || p.sellerName.toLowerCase().includes(term)) &&
    (!categoryId || p.categoryId === Number(categoryId)));
  if (sort) visible.sort((a, b) => (sort === "asc" ? a.price - b.price : b.price - a.price));

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">{onlyOffers ? "Ofertas" : "Catálogo de Productos"}</h1>
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <Input placeholder="Producto o tienda..." value={search} onChange={e => setSearch(e.target.value)} />
          <select aria-label="Categoría" className="rounded-lg border px-3 py-2" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
            <option value="">Todas las categorías</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select aria-label="Orden" className="rounded-lg border px-3 py-2" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="">Más recientes</option>
            <option value="asc">Precio: menor a mayor</option>
            <option value="desc">Precio: mayor a menor</option>
          </select>
          <Button variant="outline" onClick={() => { setSearch(""); setCategoryId(""); setSort(""); setOnlyOffers(false); }}>Limpiar</Button>
        </div>
        {isLoading ? <p className="py-12 text-center text-slate-500">Cargando productos...</p>
          : isError ? <p className="py-12 text-center text-red-600">No pudimos cargar los productos.</p>
          : visible.length === 0 ? <p className="py-12 text-center text-slate-500">{onlyOffers ? "No hay ofertas en este momento." : "No se encontraron productos."}</p>
          : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">{visible.map(p => <ProductCard key={p.id} product={p} />)}</div>}
      </main>
      <Footer />
    </div>
  );
}
