import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Grid, List, Search, Filter, Loader2 } from "lucide-react";

const categories = [
  "Todas",
  "Electrónica",
  "Ropa y Moda",
  "Alimentos",
  "Hogar",
  "Deportes",
  "Belleza",
];

export default function Catalog() {
  const [, location] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [sortBy, setSortBy] = useState("relevancia");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000000 });

  // Fetch products from backend
  const { data: products = [], isLoading } = trpc.products.getCategories.useQuery();

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (p: any) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "Todas") {
      filtered = filtered.filter((p: any) => p.category === selectedCategory);
    }

    // Filter by price range
    filtered = filtered.filter(
      (p: any) => p.price >= priceRange.min && p.price <= priceRange.max
    );

    // Sort
    if (sortBy === "precio-asc") {
      filtered.sort((a: any, b: any) => a.price - b.price);
    } else if (sortBy === "precio-desc") {
      filtered.sort((a: any, b: any) => b.price - a.price);
    }

    return filtered;
  }, [products, searchTerm, selectedCategory, sortBy, priceRange]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Page Header */}
      <section className="gradient-hero text-white py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Catálogo de Productos</h1>
          <p className="text-slate-300">
            Descubre miles de productos de calidad de vendedores locales
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="bg-slate-50 p-6 rounded-lg sticky top-20">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtros
              </h3>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Buscar</label>
                <Input
                  type="text"
                  placeholder="Producto o vendedor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Category */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">
                  Categoría
                </label>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-3 py-2 rounded transition ${
                        selectedCategory === cat
                          ? "bg-blue-600 text-white"
                          : "bg-white hover:bg-slate-100"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  Rango de Precio
                </label>
                <div className="space-y-2">
                  <Input
                    type="number"
                    placeholder="Mín"
                    value={priceRange.min}
                    onChange={(e) =>
                      setPriceRange({
                        ...priceRange,
                        min: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Máx"
                    value={priceRange.max}
                    onChange={(e) =>
                      setPriceRange({
                        ...priceRange,
                        max: parseInt(e.target.value) || 2000000,
                      })
                    }
                  />
                </div>
              </div>

              <Button className="w-full" variant="outline">
                Limpiar Filtros
              </Button>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b">
              <div className="text-sm text-slate-600">
                Mostrando {filteredProducts.length} productos
              </div>

              <div className="flex items-center gap-4">
                {/* Sort */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevancia">Relevancia</SelectItem>
                    <SelectItem value="precio-asc">Precio: Menor a Mayor</SelectItem>
                    <SelectItem value="precio-desc">Precio: Mayor a Menor</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Mode */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded ${
                      viewMode === "grid"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100"
                    }`}
                  >
                    <Grid className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded ${
                      viewMode === "list"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100"
                    }`}
                  >
                    <List className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : filteredProducts.length > 0 ? (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {filteredProducts.map((product: any) => (
                  <Card
                    key={product.id}
                    className={`hover-lift card-shadow ${
                      viewMode === "list" ? "flex" : ""
                    }`}
                  >
                    <div
                      className={`relative ${
                        viewMode === "list" ? "w-32 flex-shrink-0" : "w-full"
                      }`}
                    >
                      <div
                        className={`${
                          viewMode === "list"
                            ? "h-32 bg-slate-100"
                            : "h-48 bg-slate-100"
                        } flex items-center justify-center text-5xl`}
                      >
                        {product.imageUrl || "📦"}
                      </div>
                    </div>

                    <CardContent
                      className={`${
                        viewMode === "list" ? "flex-1" : "w-full"
                      } pt-4`}
                    >
                      <h3 className="font-semibold mb-2 line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-sm text-slate-600 mb-3">
                        {product.description?.substring(0, 50)}...
                      </p>

                      <div className="flex items-center justify-between mb-4">
                        <div className="text-xl font-bold text-blue-600">
                          ₲{(product.price / 1000).toFixed(0)}k
                        </div>
                      </div>

                      <Button className="w-full" size="sm">
                        Ver Producto
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 text-lg">
                  No se encontraron productos
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
