import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Eye, Package, TrendingUp, Star } from "lucide-react";
import SellerAnalytics from "@/components/SellerAnalytics";

// Mock seller data
const mockSellerData = {
  id: 1,
  name: "TechStore Paraguay",
  rating: 4.8,
  reviews: 342,
  totalSales: 45000000,
  activeProducts: 12,
  totalProducts: 45,
  monthlyViews: 8234,
  monthlyOrders: 156,
};

const mockProducts = [
  {
    id: 1,
    name: "Laptop Gaming",
    price: 1200000,
      stock: 15,
    imageUrl: "",
    views: 1234,
    sales: 8,
    rating: 4.6,
    status: "active",
  },
  {
    id: 2,
    name: "Cámara Digital",
    price: 450000,
      stock: 8,
    imageUrl: "",
    views: 567,
    sales: 3,
    rating: 4.8,
    status: "active",
  },
  {
    id: 3,
    name: "Auriculares Inalámbricos",
    price: 180000,
      stock: 0,
    imageUrl: "",
    views: 2341,
    sales: 12,
    rating: 4.7,
    status: "inactive",
  },
];

export default function SellerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState(mockProducts);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    category: "",
    description: "",
    imageUrl: "",
    isActive: true,
  });

  const resetForm = () => setFormData({ name: "", price: "", stock: "", category: "", description: "", imageUrl: "", isActive: true });

  const handleAddProduct = () => {
    if (formData.name && formData.price && formData.stock) {
      const newProduct = {
        id: Math.max(...products.map(p => p.id), 0) + 1,
        name: formData.name,
        price: parseInt(formData.price),
        stock: parseInt(formData.stock),
        imageUrl: formData.imageUrl,
        views: 0,
        sales: 0,
        rating: 0,
        status: formData.isActive ? "active" : "inactive",
      };
      setProducts([...products, newProduct]);
      resetForm();
      setIsAddingProduct(false);
    }
  };

  const handleEditProduct = (product: (typeof mockProducts)[number]) => {
    setFormData({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      category: "",
      description: "",
      imageUrl: product.imageUrl,
      isActive: product.status === "active",
    });
    setEditingProductId(product.id);
    setIsAddingProduct(false);
  };

  const handleSaveProduct = () => {
    if (!editingProductId || !formData.name || !formData.price || !formData.stock) return;
    setProducts(products.map((product) => product.id === editingProductId ? {
      ...product,
      name: formData.name,
      price: parseInt(formData.price),
      stock: parseInt(formData.stock),
      imageUrl: formData.imageUrl,
      status: formData.isActive ? "active" : "inactive",
    } : product));
    resetForm();
    setEditingProductId(null);
  };

  const handleDeleteProduct = (id: number) => {
    if (!window.confirm("El producto dejará de aparecer en el catálogo, pero no se eliminará de la base de datos. ¿Continuar?")) return;
    setProducts(products.filter(p => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Panel de Vendedor</h1>
          <p className="text-slate-600">
            Gestiona tus productos y visualiza el desempeño de tu tienda
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Productos Activos</p>
                  <p className="text-3xl font-bold mt-2">
                    {mockSellerData.activeProducts}
                  </p>
                </div>
                <Package className="h-10 w-10 text-blue-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Calificación</p>
                  <p className="text-3xl font-bold mt-2">
                    {mockSellerData.rating}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    ({mockSellerData.reviews} reseñas)
                  </p>
                </div>
                <Star className="h-10 w-10 text-yellow-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Vistas Este Mes</p>
                  <p className="text-3xl font-bold mt-2">
                    {mockSellerData.monthlyViews.toLocaleString()}
                  </p>
                </div>
                <Eye className="h-10 w-10 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Órdenes Este Mes</p>
                  <p className="text-3xl font-bold mt-2">
                    {mockSellerData.monthlyOrders}
                  </p>
                </div>
                <TrendingUp className="h-10 w-10 text-purple-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="products">Mis Productos</TabsTrigger>
            <TabsTrigger value="orders">Órdenes</TabsTrigger>
            <TabsTrigger value="analytics">Análisis</TabsTrigger>
            <TabsTrigger value="settings">Configuración</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Mis Productos</CardTitle>
                  <CardDescription>
                    Gestiona y publica tus productos
                  </CardDescription>
                </div>
                <Dialog open={isAddingProduct || editingProductId !== null} onOpenChange={(open) => {
                  if (!open) {
                    setIsAddingProduct(false);
                    setEditingProductId(null);
                    resetForm();
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button onClick={() => { resetForm(); setEditingProductId(null); setIsAddingProduct(true); }}>
                      <Plus className="mr-2 h-4 w-4" />
                      Nuevo Producto
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{editingProductId !== null ? "Editar Producto" : "Publicar Nuevo Producto"}</DialogTitle>
                      <DialogDescription>
                        {editingProductId !== null ? "Actualiza los datos del producto sin eliminar su historial." : "Completa los datos del producto para publicarlo en tu tienda"}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Nombre del Producto
                        </label>
                        <Input
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          placeholder="Ej: Laptop Gaming"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Precio (₲)
                          </label>
                          <Input
                            type="number"
                            value={formData.price}
                            onChange={(e) =>
                              setFormData({ ...formData, price: e.target.value })
                            }
                            placeholder="1200000"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Stock
                          </label>
                          <Input
                            type="number"
                            value={formData.stock}
                            onChange={(e) =>
                              setFormData({ ...formData, stock: e.target.value })
                            }
                            placeholder="15"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Categoría
                        </label>
                        <select className="w-full px-3 py-2 border rounded-lg">
                          <option>Electrónica</option>
                          <option>Ropa</option>
                          <option>Alimentos</option>
                          <option>Hogar</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Descripción
                        </label>
                        <textarea
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({ ...formData, description: e.target.value })
                          }
                          placeholder="Describe tu producto..."
                          className="w-full px-3 py-2 border rounded-lg"
                          rows={4}
                        />
                      </div>
                      <div>
                        <label htmlFor="product-image-url" className="block text-sm font-medium mb-2">
                          URL de imagen del producto
                        </label>
                        <Input
                          id="product-image-url"
                          type="url"
                          value={formData.imageUrl}
                          onChange={(e) =>
                            setFormData({ ...formData, imageUrl: e.target.value })
                          }
                          placeholder="https://ejemplo.com/imagen-producto.jpg"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          Usa un enlace público que termine o apunte a una imagen.
                        </p>
                      </div>
                      <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) =>
                            setFormData({ ...formData, isActive: e.target.checked })
                          }
                          className="mt-1 h-4 w-4 accent-blue-600"
                        />
                        <span>
                          <span className="block text-sm font-medium text-slate-800">Producto activo y visible</span>
                          <span className="block text-xs text-slate-500 mt-1">
                            Desmarca esta opción si el producto está en falta. No se elimina y podrás activarlo después.
                          </span>
                        </span>
                      </label>
                      <div className="flex gap-3 justify-end">
                        <Button
                          variant="outline"
                          onClick={() => { setIsAddingProduct(false); setEditingProductId(null); resetForm(); }}
                        >
                          Cancelar
                        </Button>
                        <Button onClick={editingProductId !== null ? handleSaveProduct : handleAddProduct}>
                          {editingProductId !== null ? "Guardar Cambios" : "Publicar Producto"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>

              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold">
                          Producto
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">
                          Precio
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">
                          Stock
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">
                          Vistas
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">
                          Ventas
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">
                          Rating
                        </th>
                        <th className="text-left py-3 px-4 font-semibold">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id} className="border-b hover:bg-slate-50">
                          <td className="py-3 px-4">{product.name}</td>
                          <td className="py-3 px-4">
                            ₲{(product.price / 1000).toFixed(0)}k
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded text-sm ${
                                product.stock > 0
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {product.stock}
                            </span>
                          </td>
                          <td className="py-3 px-4">{product.views}</td>
                          <td className="py-3 px-4">{product.sales}</td>
                          <td className="py-3 px-4">
                            <span className="flex items-center gap-1">
                              ⭐ {product.rating}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button onClick={() => handleEditProduct(product)} className="p-2 hover:bg-blue-100 rounded" aria-label={`Editar ${product.name}`}>
                                <Edit className="h-4 w-4 text-blue-600" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-2 hover:bg-red-100 rounded"
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Órdenes Recientes</CardTitle>
                <CardDescription>
                  Últimas órdenes de tus clientes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <p className="text-slate-600">
                    No hay órdenes disponibles en este momento
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-6">
            <SellerAnalytics />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Configuración de Tienda</CardTitle>
                <CardDescription>
                  Actualiza la información de tu tienda
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Nombre de Tienda
                  </label>
                  <Input defaultValue={mockSellerData.name} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Descripción
                  </label>
                  <textarea
                    defaultValue="Tienda especializada en tecnología de calidad"
                    className="w-full px-3 py-2 border rounded-lg"
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Teléfono
                    </label>
                    <Input defaultValue="+595 21 123 456" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Email
                    </label>
                    <Input defaultValue="contacto@techstore.com.py" />
                  </div>
                </div>
                <Button>Guardar Cambios</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}
