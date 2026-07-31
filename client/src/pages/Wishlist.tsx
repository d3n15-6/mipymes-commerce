import { useState } from "react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Trash2, ShoppingCart, Share2 } from "lucide-react";

// Mock wishlist items
const mockWishlistItems = [
  {
    id: 1,
    name: "Laptop Gaming",
    price: 1200000,
    originalPrice: 1500000,
    image: "💻",
    seller: "TechStore Paraguay",
    rating: 4.8,
    reviews: 342,
    inStock: true,
    discount: 20,
  },
  {
    id: 2,
    name: "Cámara Digital",
    price: 450000,
    originalPrice: 450000,
    image: "📷",
    seller: "Photography Pro",
    rating: 4.9,
    reviews: 124,
    inStock: true,
    discount: 0,
  },
  {
    id: 3,
    name: "Auriculares Premium",
    price: 280000,
    originalPrice: 350000,
    image: "🎧",
    seller: "Audio Store",
    rating: 4.6,
    reviews: 89,
    inStock: false,
    discount: 20,
  },
  {
    id: 4,
    name: "Monitor 4K",
    price: 800000,
    originalPrice: 1000000,
    image: "🖥️",
    seller: "TechStore Paraguay",
    rating: 4.7,
    reviews: 156,
    inStock: true,
    discount: 20,
  },
  {
    id: 5,
    name: "Teclado Mecánico",
    price: 320000,
    originalPrice: 400000,
    image: "⌨️",
    seller: "Gaming Gear",
    rating: 4.5,
    reviews: 78,
    inStock: true,
    discount: 20,
  },
];

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState(mockWishlistItems);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const handleRemoveItem = (id: number) => {
    setWishlistItems(wishlistItems.filter((item) => item.id !== id));
  };

  const handleAddToCart = (id: number) => {
    // TODO: Implement add to cart functionality
    alert(`Producto ${id} añadido al carrito`);
  };

  const handleShare = (id: number) => {
    // TODO: Implement share functionality
    alert(`Compartiendo producto ${id}`);
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <Heart className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-4">Tu lista de favoritos está vacía</h1>
          <p className="text-slate-600 mb-8">
            Guarda tus productos favoritos para comprarlos después
          </p>
          <Link href="/catalog">
            <a>
              <Button size="lg">Explorar Productos</Button>
            </a>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Mi Lista de Favoritos</h1>
            <p className="text-slate-600">
              {wishlistItems.length} {wishlistItems.length === 1 ? "producto" : "productos"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-4 py-2 rounded-lg transition ${
                viewMode === "grid"
                  ? "bg-blue-600 text-white"
                  : "bg-white border border-slate-300"
              }`}
            >
              Grilla
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-4 py-2 rounded-lg transition ${
                viewMode === "list"
                  ? "bg-blue-600 text-white"
                  : "bg-white border border-slate-300"
              }`}
            >
              Lista
            </button>
          </div>
        </div>

        {/* Grid View */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item) => (
              <Card key={item.id} className="hover:shadow-lg transition overflow-hidden">
                <div className="relative">
                  {/* Product Image */}
                  <div className="bg-slate-100 h-48 flex items-center justify-center text-6xl relative">
                    {item.image}
                    {item.discount > 0 && (
                      <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        -{item.discount}%
                      </div>
                    )}
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="absolute top-3 left-3 p-2 bg-white rounded-full hover:bg-red-100 transition"
                    >
                      <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                    </button>
                  </div>

                  {/* Stock Status */}
                  {!item.inStock && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white font-bold">Agotado</span>
                    </div>
                  )}
                </div>

                <CardContent className="pt-4">
                  {/* Product Info */}
                  <h3 className="font-semibold text-lg mb-1">{item.name}</h3>
                  <p className="text-sm text-slate-600 mb-3">{item.seller}</p>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm">⭐ {item.rating}</span>
                    <span className="text-xs text-slate-600">
                      ({item.reviews} reseñas)
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-blue-600">
                        ₲{(item.price / 1000).toFixed(0)}k
                      </span>
                      {item.originalPrice > item.price && (
                        <span className="text-sm text-slate-500 line-through">
                          ₲{(item.originalPrice / 1000).toFixed(0)}k
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      disabled={!item.inStock}
                      onClick={() => handleAddToCart(item.id)}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Agregar al Carrito
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleShare(item.id)}
                    >
                      <Share2 className="mr-2 h-4 w-4" />
                      Compartir
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* List View */}
        {viewMode === "list" && (
          <div className="space-y-4">
            {wishlistItems.map((item) => (
              <Card key={item.id} className="hover:shadow-lg transition">
                <CardContent className="pt-6">
                  <div className="flex gap-6">
                    {/* Image */}
                    <div className="w-32 h-32 bg-slate-100 rounded-lg flex items-center justify-center text-5xl flex-shrink-0 relative">
                      {item.image}
                      {item.discount > 0 && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                          -{item.discount}%
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{item.name}</h3>
                      <p className="text-slate-600 mb-3">{item.seller}</p>

                      <div className="flex items-center gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">⭐ {item.rating}</span>
                          <span className="text-xs text-slate-600">
                            ({item.reviews} reseñas)
                          </span>
                        </div>
                        {!item.inStock && (
                          <span className="text-sm text-red-600 font-medium">
                            Agotado
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-2xl font-bold text-blue-600">
                          ₲{(item.price / 1000).toFixed(0)}k
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="text-sm text-slate-500 line-through">
                            ₲{(item.originalPrice / 1000).toFixed(0)}k
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 justify-center">
                      <Button
                        size="sm"
                        disabled={!item.inStock}
                        onClick={() => handleAddToCart(item.id)}
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Agregar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleShare(item.id)}
                      >
                        <Share2 className="mr-2 h-4 w-4" />
                        Compartir
                      </Button>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-2 hover:bg-red-100 rounded text-red-600 transition"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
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
