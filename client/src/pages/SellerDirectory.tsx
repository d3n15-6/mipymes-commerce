import { useMemo, useState } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Phone, Mail, Globe, Star, Store, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function SellerDirectory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [sortBy, setSortBy] = useState("rating");
  const { data: sellers = [], isLoading, isError } = trpc.stores.list.useQuery();

  const categories = useMemo(
    () => ["Todas", ...Array.from(new Set(sellers.map((seller) => seller.category).filter(Boolean))).sort()],
    [sellers]
  );

  const filteredSellers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return sellers
      .filter((seller) => {
        const matchesSearch = !query || [seller.name, seller.city, seller.category, seller.description]
          .some((value) => value?.toLowerCase().includes(query));
        const matchesCategory = selectedCategory === "Todas" || seller.category === selectedCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "products") return b.productCount - a.productCount;
        return b.rating - a.rating;
      });
  }, [sellers, searchTerm, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <section className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Directorio de Tiendas MiPyME</h1>
          <p className="text-slate-300 text-lg">Descubre y conecta con negocios locales verificados</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-10">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Input
                type="text"
                placeholder="Buscar tienda, ciudad o categoría..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="pl-10"
              />
              <Search className="absolute left-3 top-3 text-slate-400 h-5 w-5" />
            </div>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="px-4 py-2 border rounded-lg bg-white">
              <option value="rating">Mejor calificación</option>
              <option value="name">Nombre A-Z</option>
              <option value="products">Más productos</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button key={category} onClick={() => setSelectedCategory(category)} className={`px-4 py-2 rounded-full transition ${selectedCategory === category ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-900 hover:bg-slate-200"}`}>
                {category}
              </button>
            ))}
          </div>
        </div>

        {isLoading && <div className="py-20 text-center text-slate-500"><Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-blue-600" />Cargando tiendas reales...</div>}
        {isError && <div className="py-20 text-center"><Store className="h-12 w-12 mx-auto mb-4 text-red-300" /><h2 className="text-2xl font-bold mb-2">No pudimos cargar el directorio</h2><p className="text-slate-600">Intenta nuevamente más tarde.</p></div>}
        {!isLoading && !isError && filteredSellers.length === 0 && <div className="py-20 text-center"><Search className="h-12 w-12 text-slate-300 mx-auto mb-4" /><p className="text-slate-600 text-lg">No se encontraron tiendas con esos filtros.</p></div>}

        {!isLoading && !isError && filteredSellers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSellers.map((seller) => (
              <Card key={seller.id} className="hover:shadow-lg transition overflow-hidden">
                <div className="bg-gradient-to-r from-blue-50 to-slate-50 p-6 text-center">
                  <div className="h-20 w-20 mx-auto mb-3 rounded-2xl bg-white flex items-center justify-center overflow-hidden text-blue-600">
                    {seller.logoUrl ? <img src={seller.logoUrl} alt={`Logo de ${seller.name}`} className="h-full w-full object-cover" /> : <Store className="h-10 w-10" />}
                  </div>
                  <h3 className="text-xl font-bold">{seller.name}</h3>
                  {seller.verified && <p className="text-sm text-green-600 font-medium mt-1">✓ Verificado</p>}
                </div>
                <CardContent className="pt-6">
                  <div className="mb-4"><p className="text-sm text-blue-600 font-medium">{seller.category}</p><p className="text-sm text-slate-600 mt-2 line-clamp-2">{seller.description}</p></div>
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b"><Star className="h-4 w-4 fill-yellow-500 text-yellow-500" /><span className="font-bold">{seller.rating ? seller.rating.toFixed(1) : "Nueva"}</span><span className="text-slate-600 text-sm">({seller.reviews} reseñas)</span></div>
                  <div className="space-y-2 mb-4 pb-4 border-b text-sm">
                    <div className="flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4" /><span>{seller.city}</span></div>
                    <div className="flex items-center gap-2 text-slate-600"><span className="font-medium">Productos:</span><span>{seller.productCount}</span></div>
                    {seller.phone && <div className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4" /><span>{seller.phone}</span></div>}
                    {seller.email && <div className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4" /><span className="truncate">{seller.email}</span></div>}
                    {seller.website && <div className="flex items-center gap-2 text-blue-600"><Globe className="h-4 w-4" /><a href={seller.website.startsWith("http") ? seller.website : `https://${seller.website}`} target="_blank" rel="noopener noreferrer" className="hover:underline truncate">{seller.website}</a></div>}
                  </div>
                  <Link href={`/seller/${seller.id}`}><a><Button className="w-full">Ver Tienda</Button></a></Link>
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
