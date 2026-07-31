import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Star, MessageSquare, ThumbsUp } from "lucide-react";

// Mock reviews data
const mockReviews = [
  {
    id: 1,
    productName: "Laptop Gaming",
    buyerName: "Juan Rodríguez",
    rating: 5,
    comment: "Excelente producto, llegó rápido y en perfecto estado. Muy recomendado.",
    date: "2024-07-25",
    helpful: 24,
    verified: true,
  },
  {
    id: 2,
    productName: "Laptop Gaming",
    buyerName: "María García",
    rating: 4,
    comment: "Muy buena calidad, aunque el envío tardó un poco más de lo esperado.",
    date: "2024-07-20",
    helpful: 12,
    verified: true,
  },
  {
    id: 3,
    productName: "Cámara Digital",
    buyerName: "Carlos López",
    rating: 5,
    comment: "Perfecta para fotografía profesional. El vendedor fue muy atento.",
    date: "2024-07-18",
    helpful: 18,
    verified: true,
  },
  {
    id: 4,
    productName: "Auriculares Inalámbricos",
    buyerName: "Ana Martínez",
    rating: 3,
    comment: "Buena relación precio-calidad, pero la batería no dura tanto como promete.",
    date: "2024-07-15",
    helpful: 8,
    verified: true,
  },
  {
    id: 5,
    productName: "Laptop Gaming",
    buyerName: "Pedro Fernández",
    rating: 5,
    comment: "Increíble rendimiento. Recomiendo 100% esta tienda.",
    date: "2024-07-12",
    helpful: 31,
    verified: true,
  },
];

const ratingDistribution = {
  5: 45,
  4: 30,
  3: 15,
  2: 7,
  1: 3,
};

export default function Reviews() {
  const [reviews, setReviews] = useState(mockReviews);
  const [sortBy, setSortBy] = useState("recent");
  const [filterRating, setFilterRating] = useState(0);
  const [isAddingReview, setIsAddingReview] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    comment: "",
  });

  const handleAddReview = () => {
    if (formData.comment.trim()) {
      const newReview = {
        id: Math.max(...reviews.map(r => r.id), 0) + 1,
        productName: "Laptop Gaming",
        buyerName: "Tu Nombre",
        rating: formData.rating,
        comment: formData.comment,
        date: new Date().toISOString().split('T')[0],
        helpful: 0,
        verified: true,
      };
      setReviews([newReview, ...reviews]);
      setFormData({ rating: 5, comment: "" });
      setIsAddingReview(false);
    }
  };

  const filteredReviews = reviews.filter(
    (review) => filterRating === 0 || review.rating === filterRating
  );

  const sortedReviews = [...filteredReviews].sort((a, b) => {
    if (sortBy === "recent") {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sortBy === "helpful") {
      return b.helpful - a.helpful;
    } else if (sortBy === "rating-high") {
      return b.rating - a.rating;
    } else if (sortBy === "rating-low") {
      return a.rating - b.rating;
    }
    return 0;
  });

  const averageRating = (
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  ).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Reseñas y Valoraciones</h1>
          <p className="text-slate-600">
            Opiniones de compradores verificados sobre nuestros productos
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Resumen de Calificaciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Average Rating */}
                <div className="text-center pb-6 border-b">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {averageRating}
                  </div>
                  <div className="flex justify-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < Math.round(parseFloat(averageRating))
                            ? "fill-yellow-500 text-yellow-500"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600">
                    Basado en {reviews.length} reseñas
                  </p>
                </div>

                {/* Rating Distribution */}
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <button
                      key={rating}
                      onClick={() =>
                        setFilterRating(filterRating === rating ? 0 : rating)
                      }
                      className={`w-full text-left p-2 rounded transition ${
                        filterRating === rating
                          ? "bg-blue-100"
                          : "hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{rating}</span>
                        <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                        <span className="text-xs text-slate-600 ml-auto">
                          {ratingDistribution[rating as keyof typeof ratingDistribution]}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-yellow-500 h-2 rounded-full"
                          style={{
                            width: `${ratingDistribution[rating as keyof typeof ratingDistribution]}%`,
                          }}
                        />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Add Review Button */}
                <Dialog open={isAddingReview} onOpenChange={setIsAddingReview}>
                  <DialogTrigger asChild>
                    <Button className="w-full">Escribir Reseña</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Compartir tu Opinión</DialogTitle>
                      <DialogDescription>
                        Ayuda a otros compradores con tu experiencia
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Calificación
                        </label>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              onClick={() =>
                                setFormData({ ...formData, rating })
                              }
                              className="p-2"
                            >
                              <Star
                                className={`h-6 w-6 ${
                                  rating <= formData.rating
                                    ? "fill-yellow-500 text-yellow-500"
                                    : "text-slate-300"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Tu Opinión
                        </label>
                        <Textarea
                          value={formData.comment}
                          onChange={(e) =>
                            setFormData({ ...formData, comment: e.target.value })
                          }
                          placeholder="Comparte tu experiencia con este producto..."
                          rows={5}
                        />
                      </div>
                      <div className="flex gap-3 justify-end">
                        <Button
                          variant="outline"
                          onClick={() => setIsAddingReview(false)}
                        >
                          Cancelar
                        </Button>
                        <Button onClick={handleAddReview}>
                          Publicar Reseña
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-3">
            {/* Sort Options */}
            <div className="flex gap-4 mb-6">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="recent">Más Recientes</option>
                <option value="helpful">Más Útiles</option>
                <option value="rating-high">Mayor Calificación</option>
                <option value="rating-low">Menor Calificación</option>
              </select>
            </div>

            {/* Reviews */}
            <div className="space-y-4">
              {sortedReviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? "fill-yellow-500 text-yellow-500"
                                    : "text-slate-300"
                                }`}
                              />
                            ))}
                          </div>
                          {review.verified && (
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              Compra Verificada
                            </span>
                          )}
                        </div>
                        <h4 className="font-semibold">{review.buyerName}</h4>
                        <p className="text-sm text-slate-600">
                          {review.productName} • {review.date}
                        </p>
                      </div>
                    </div>

                    <p className="text-slate-700 mb-4">{review.comment}</p>

                    <div className="flex items-center gap-4 pt-4 border-t">
                      <button className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition">
                        <ThumbsUp className="h-4 w-4" />
                        <span className="text-sm">Útil ({review.helpful})</span>
                      </button>
                      <button className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition">
                        <MessageSquare className="h-4 w-4" />
                        <span className="text-sm">Responder</span>
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
