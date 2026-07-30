import { useState } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Share2, MessageCircle, MapPin, Phone, Mail } from "lucide-react";

// Mock product data
const mockProduct = {
  id: 1,
  name: "Laptop Gaming de Alto Rendimiento",
  price: 1200000,
  originalPrice: 1400000,
  rating: 4.6,
  reviews: 128,
  stock: 15,
  category: "Electrónica",
  description: `Esta laptop gaming de última generación ofrece un rendimiento excepcional para juegos y trabajo profesional. 
  
  Características principales:
  - Procesador Intel Core i7 de 12ª generación
  - Tarjeta gráfica NVIDIA RTX 3060
  - 16GB de RAM DDR5
  - SSD NVMe de 512GB
  - Pantalla 15.6" 144Hz IPS
  - Batería de 6 horas de autonomía
  - Peso: 2.1kg
  
  Perfecta para gaming, edición de video y tareas profesionales.`,
  images: ["💻", "🖥️", "⌨️", "🖱️"],
  seller: {
    id: 1,
    name: "TechStore Paraguay",
    rating: 4.8,
    reviews: 342,
    verified: true,
    description: "Tienda especializada en tecnología de calidad",
    city: "Asunción",
    phone: "+595 21 123 456",
    email: "contacto@techstore.com.py",
    logo: "🏪",
  },
};

const reviews = [
  {
    id: 1,
    author: "Juan Pérez",
    rating: 5,
    date: "2026-07-20",
    comment: "Excelente producto, llegó rápido y en perfecto estado. Muy recomendado.",
  },
  {
    id: 2,
    author: "María García",
    rating: 4,
    date: "2026-07-18",
    comment: "Buena calidad, aunque el precio es un poco alto. Pero vale la pena.",
  },
  {
    id: 3,
    author: "Carlos López",
    rating: 5,
    date: "2026-07-15",
    comment: "Perfecto para gaming. El vendedor fue muy atento y responsable.",
  },
];

export default function ProductDetail() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-8">
          <Link href="/">
            <a className="hover:text-slate-900">Inicio</a>
          </Link>
          <span>/</span>
          <Link href="/catalog">
            <a className="hover:text-slate-900">Catálogo</a>
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-medium">{mockProduct.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product Images */}
          <div className="lg:col-span-2">
            <div className="bg-slate-100 rounded-lg p-8 mb-4">
              <div className="text-9xl text-center mb-4">
                {mockProduct.images[selectedImage]}
              </div>
              <p className="text-center text-slate-600">
                Imagen {selectedImage + 1} de {mockProduct.images.length}
              </p>
            </div>

            {/* Thumbnail Gallery */}
            <div className="flex gap-4">
              {mockProduct.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-lg flex items-center justify-center text-4xl ${
                    selectedImage === idx
                      ? "bg-blue-600 border-2 border-blue-600"
                      : "bg-slate-100 border-2 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {img}
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <CardTitle className="text-2xl">{mockProduct.name}</CardTitle>
                    <CardDescription className="mt-2">
                      {mockProduct.category}
                    </CardDescription>
                  </div>
                  <button
                    onClick={() => setIsWishlisted(!isWishlisted)}
                    className="p-2 hover:bg-slate-100 rounded-lg"
                  >
                    <Heart
                      className={`h-6 w-6 ${
                        isWishlisted
                          ? "fill-red-500 text-red-500"
                          : "text-slate-400"
                      }`}
                    />
                  </button>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-500">⭐</span>
                    <span className="font-bold">{mockProduct.rating}</span>
                    <span className="text-slate-600">
                      ({mockProduct.reviews} reseñas)
                    </span>
                  </div>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-bold text-blue-600">
                      ₲{(mockProduct.price / 1000).toFixed(0)}k
                    </span>
                    <span className="text-lg text-slate-500 line-through">
                      ₲{(mockProduct.originalPrice / 1000).toFixed(0)}k
                    </span>
                    <span className="text-lg font-bold text-red-500">
                      -14%
                    </span>
                  </div>
                </div>

                {/* Stock */}
                <div className="mb-6">
                  <p className="text-sm text-slate-600">
                    Stock disponible:{" "}
                    <span className="font-bold text-green-600">
                      {mockProduct.stock} unidades
                    </span>
                  </p>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Cantidad
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 border rounded hover:bg-slate-100"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-bold">{quantity}</span>
                    <button
                      onClick={() =>
                        setQuantity(Math.min(mockProduct.stock, quantity + 1))
                      }
                      className="px-3 py-2 border rounded hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <Button className="w-full" size="lg">
                  Agregar al Carrito
                </Button>
                <Button variant="outline" className="w-full" size="lg">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Contactar Vendedor
                </Button>

                {/* Share */}
                <Button variant="outline" className="w-full" size="sm">
                  <Share2 className="mr-2 h-4 w-4" />
                  Compartir
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Seller Info */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="description">Descripción</TabsTrigger>
                <TabsTrigger value="reviews">Reseñas</TabsTrigger>
                <TabsTrigger value="seller">Vendedor</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="prose prose-sm max-w-none whitespace-pre-line">
                      {mockProduct.description}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6 space-y-4">
                {reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold">{review.author}</p>
                          <p className="text-sm text-slate-600">{review.date}</p>
                        </div>
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={
                                i < review.rating
                                  ? "text-yellow-500"
                                  : "text-slate-300"
                              }
                            >
                              ⭐
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-700">{review.comment}</p>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="seller" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center mb-6">
                      <div className="text-6xl mb-4">{mockProduct.seller.logo}</div>
                      <h3 className="text-2xl font-bold">
                        {mockProduct.seller.name}
                      </h3>
                      {mockProduct.seller.verified && (
                        <p className="text-sm text-green-600 font-medium mt-2">
                          ✓ Vendedor Verificado
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 mb-6">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">Calificación:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-500">⭐</span>
                          <span className="font-bold">
                            {mockProduct.seller.rating}
                          </span>
                          <span className="text-slate-600">
                            ({mockProduct.seller.reviews} reseñas)
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-slate-700 mb-6">
                      {mockProduct.seller.description}
                    </p>

                    <div className="space-y-3 border-t pt-6">
                      <div className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-slate-600" />
                        <span>{mockProduct.seller.city}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-slate-600" />
                        <span>{mockProduct.seller.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-slate-600" />
                        <span>{mockProduct.seller.email}</span>
                      </div>
                    </div>

                    <Button className="w-full mt-6">
                      Visitar Tienda
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Related Products */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Productos Relacionados</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-3 border rounded-lg hover:shadow-md transition cursor-pointer"
                  >
                    <div className="text-4xl mb-2 text-center">💻</div>
                    <p className="text-sm font-medium line-clamp-2">
                      Producto Relacionado {i}
                    </p>
                    <p className="text-sm text-blue-600 font-bold mt-2">
                      ₲{(800000 + i * 50000) / 1000}k
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
