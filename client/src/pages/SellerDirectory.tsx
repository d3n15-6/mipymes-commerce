import { useState, useMemo } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, MapPin, Phone, Mail, Globe, Star } from "lucide-react";

// Mock sellers data
const mockSellers = [
  {
    id: 1,
    name: "TechStore Paraguay",
    category: "Electrónica",
    city: "Asunción",
    rating: 4.8,
    reviews: 342,
    verified: true,
    description: "Tienda especializada en tecnología de calidad",
    logo: "🏪",
    productCount: 45,
    phone: "+595 21 123 456",
    email: "contacto@techstore.com.py",
    website: "techstore.com.py",
  },
  {
    id: 2,
    name: "Artesanías del Iguazú",
    category: "Artesanías",
    city: "Puerto Iguazú",
    rating: 4.9,
    reviews: 124,
    verified: true,
    description: "Productos artesanales únicos de la región",
    logo: "🎨",
    productCount: 32,
    phone: "+595 27 654 321",
    email: "info@artesanias.com.py",
    website: "artesanias.com.py",
  },
  {
    id: 3,
    name: "Café Paraguayo Premium",
    category: "Alimentos",
    city: "Villarrica",
    rating: 4.7,
    reviews: 89,
    verified: true,
    description: "Café de origen 100% paraguayo",
    logo: "☕",
    productCount: 18,
    phone: "+595 56 789 012",
    email: "ventas@cafeparaguayo.com.py",
    website: "cafeparaguayo.com.py",
  },
  {
    id: 4,
    name: "Textiles Tradicionales",
    category: "Ropa",
    city: "Asunción",
    rating: 4.6,
    reviews: 156,
    verified: true,
    description: "Ropa tradicional paraguaya",
    logo: "🧵",
    productCount: 52,
    phone: "+595 21 456 789",
    email: "contacto@textiles.com.py",
    website: "textiles.com.py",
  },
  {
    id: 5,
    name: "Muebles Artesanales",
    category: "Hogar",
    city: "Encarnación",
    rating: 4.5,
    reviews: 78,
    verified: false,
    description: "Muebles hechos a mano con madera local",
    logo: "🪑",
    productCount: 28,
    phone: "+595 71 234 567",
    email: "info@muebles.com.py",
    website: "muebles.com.py",
  },
  {
    id: 6,
    name: "SportWear Paraguay",
    category: "Deportes",
    city: "Asunción",
    rating: 4.4,
    reviews: 203,
    verified: true,
    description: "Ropa y equipamiento deportivo de calidad",
    logo: "⚽",
    productCount: 67,
    phone: "+595 21 987 654",
    email: "ventas@sportwear.com.py",
    website: "sportwear.com.py",
  },
];

const categories = [
  "Todas",
  "Electrónica",
  "Artesanías",
  "Alimentos",
  "Ropa",
  "Hogar",
  "Deportes",
];

export default function SellerDirectory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [sortBy, setSortBy] = useState("rating");

  const filteredSellers = useMemo(() => {
    let filtered = mockSellers;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "Todas") {
      filtered = filtered.filter((s) => s.category === selectedCategory);
    }

    // Sort
    if (sortBy === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "name") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "products") {
      filtered.sort((a, b) => b.productCount - a.productCount);
    }

    return filtered;
  }, [searchTerm, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Page Header */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Directorio de Tiendas MiPyME</h1>
          <p className="text-slate-300 text-lg">
            Descubre y conecta con negocios locales verificados
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Search and Filters */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Input
                type="text"
                placeholder="Buscar tienda o ciudad..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              <Search className="absolute left-3 top-3 text-slate-400 h-5 w-5" />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="rating">Mejor Calificación</option>
              <option value="name">Nombre A-Z</option>
              <option value="products">Más Productos</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full transition ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Sellers Grid */}
        {filteredSellers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSellers.map((seller) => (
              <Card key={seller.id} className="hover:shadow-lg transition overflow-hidden">
                {/* Header with logo */}
                <div className="bg-gradient-to-r from-blue-50 to-slate-50 p-6 text-center">
                  <div className="text-6xl mb-3">{seller.logo}</div>
                  <h3 className="text-xl font-bold">{seller.name}</h3>
                  {seller.verified && (
                    <p className="text-sm text-green-600 font-medium mt-1">
                      ✓ Verificado
                    </p>
                  )}
                </div>

                <CardContent className="pt-6">
                  {/* Category and Description */}
                  <div className="mb-4">
                    <p className="text-sm text-blue-600 font-medium">
                      {seller.category}
                    </p>
                    <p className="text-sm text-slate-600 mt-2">
                      {seller.description}
                    </p>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    <span className="font-bold">{seller.rating}</span>
                    <span className="text-slate-600 text-sm">
                      ({seller.reviews} reseñas)
                    </span>
                  </div>

                  {/* Info */}
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <MapPin className="h-4 w-4" />
                      <span>{seller.city}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="font-medium">Productos:</span>
                      <span>{seller.productCount}</span>
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="space-y-2 mb-6 pb-6 border-b text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone className="h-4 w-4" />
                      <span>{seller.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{seller.email}</span>
                    </div>
                    {seller.website && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <Globe className="h-4 w-4" />
                        <a
                          href={`https://${seller.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline truncate"
                        >
                          {seller.website}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <Link href={`/seller/${seller.id}`}>
                      <a>
                        <Button className="w-full">Ver Tienda</Button>
                      </a>
                    </Link>
                    <Button variant="outline" className="w-full">
                      Contactar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 text-lg">
              No se encontraron tiendas
            </p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
