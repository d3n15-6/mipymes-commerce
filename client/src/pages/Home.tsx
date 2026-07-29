import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Store, Zap, Shield, TrendingUp } from "lucide-react";

const categories = [
  { name: "Electrónica", icon: "⚡", color: "bg-blue-100" },
  { name: "Ropa y Moda", icon: "👕", color: "bg-pink-100" },
  { name: "Alimentos", icon: "🍎", color: "bg-green-100" },
  { name: "Hogar", icon: "🏠", color: "bg-amber-100" },
  { name: "Deportes", icon: "⚽", color: "bg-orange-100" },
  { name: "Belleza", icon: "💄", color: "bg-purple-100" },
];

const featuredMipymes = [
  {
    id: 1,
    name: "Artesanías del Iguazú",
    category: "Artesanías",
    rating: 4.8,
    reviews: 124,
    image: "🎨",
    description: "Productos artesanales únicos de la región",
  },
  {
    id: 2,
    name: "Café Paraguayo Premium",
    category: "Alimentos",
    rating: 4.9,
    reviews: 89,
    image: "☕",
    description: "Café de origen 100% paraguayo",
  },
  {
    id: 3,
    name: "Textiles Tradicionales",
    category: "Ropa",
    rating: 4.7,
    reviews: 156,
    image: "🧵",
    description: "Ropa tradicional paraguaya",
  },
];

const featuredProducts = [
  {
    id: 1,
    name: "Laptop Gaming",
    price: 1200000,
    seller: "TechStore",
    rating: 4.6,
    image: "💻",
    discount: 15,
  },
  {
    id: 2,
    name: "Cámara Digital",
    price: 450000,
    seller: "Photography Pro",
    rating: 4.8,
    image: "📷",
    discount: 10,
  },
  {
    id: 3,
    name: "Auriculares Inalámbricos",
    price: 180000,
    seller: "Audio Store",
    rating: 4.7,
    image: "🎧",
    discount: 20,
  },
  {
    id: 4,
    name: "Reloj Inteligente",
    price: 280000,
    seller: "Tech Gadgets",
    rating: 4.5,
    image: "⌚",
    discount: 12,
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Descubre MiPyMEs Locales
              </h1>
              <p className="text-xl text-slate-300 mb-8">
                Conecta con negocios locales y encuentra productos únicos de
                calidad en un solo lugar.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/catalog">
                  <a>
                    <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                      Explorar Catálogo
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </a>
                </Link>
                <Link href="/register">
                  <a>
                    <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-slate-900">
                      Vender Ahora
                    </Button>
                  </a>
                </Link>
              </div>
            </div>
            <div className="text-center">
              <div className="text-8xl mb-4">🏪</div>
              <p className="text-slate-300">
                Apoyando a miles de MiPyMEs en Paraguay
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            ¿Por qué elegir MiPyMEs Market?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Zap className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Rápido y Seguro</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Compra y vende con confianza en nuestra plataforma segura
                </CardDescription>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Store className="h-8 w-8 text-green-600 mb-2" />
                <CardTitle>Apoya lo Local</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Cada compra apoya directamente a negocios locales
                </CardDescription>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Shield className="h-8 w-8 text-purple-600 mb-2" />
                <CardTitle>Garantía de Calidad</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Vendedores verificados y productos de calidad garantizada
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-12">Categorías Destacadas</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat.name} href={`/catalog?category=${cat.name}`}>
                <a>
                  <Card className="hover:shadow-lg transition cursor-pointer">
                    <CardContent className="pt-6 text-center">
                      <div className={`text-4xl mb-2 ${cat.color} rounded-lg py-3`}>
                        {cat.icon}
                      </div>
                      <p className="font-medium text-sm">{cat.name}</p>
                    </CardContent>
                  </Card>
                </a>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured MiPyMEs */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold">MiPyMEs Destacadas</h2>
            <Link href="/sellers">
              <a className="text-blue-600 hover:text-blue-700 flex items-center gap-2">
                Ver todas <ArrowRight className="h-4 w-4" />
              </a>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredMipymes.map((mipyme) => (
              <Card key={mipyme.id} className="hover:shadow-lg transition">
                <CardHeader>
                  <div className="text-5xl mb-4 text-center">{mipyme.image}</div>
                  <CardTitle>{mipyme.name}</CardTitle>
                  <CardDescription>{mipyme.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 mb-4">
                    {mipyme.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">⭐</span>
                      <span className="font-semibold">{mipyme.rating}</span>
                      <span className="text-slate-500 text-sm">
                        ({mipyme.reviews})
                      </span>
                    </div>
                    <Button variant="outline" size="sm">
                      Ver Tienda
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold">Productos en Oferta</h2>
            <Link href="/catalog">
              <a className="text-blue-600 hover:text-blue-700 flex items-center gap-2">
                Ver más <ArrowRight className="h-4 w-4" />
              </a>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Card key={product.id} className="hover:shadow-lg transition overflow-hidden">
                <div className="relative">
                  <div className="text-5xl bg-slate-100 py-8 text-center">
                    {product.image}
                  </div>
                  {product.discount > 0 && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-bold">
                      -{product.discount}%
                    </div>
                  )}
                </div>
                <CardContent className="pt-4">
                  <h3 className="font-semibold mb-2">{product.name}</h3>
                  <p className="text-sm text-slate-600 mb-3">{product.seller}</p>
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-xl font-bold text-blue-600">
                      ₲{(product.price / 1000).toFixed(0)}k
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">⭐</span>
                      <span className="text-sm font-semibold">{product.rating}</span>
                    </div>
                  </div>
                  <Button className="w-full" size="sm">
                    Ver Producto
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            ¿Eres una MiPyME? Comienza a vender hoy
          </h2>
          <p className="text-lg mb-8 text-blue-100">
            Únete a miles de negocios locales que ya están creciendo en
            MiPyMEs Market
          </p>
          <Link href="/register">
            <a>
              <Button size="lg" className="bg-white text-blue-600 hover:bg-slate-100">
                Registrar mi Negocio
              </Button>
            </a>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
