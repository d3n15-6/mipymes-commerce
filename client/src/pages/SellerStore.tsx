import { Link, useRoute } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Globe, Mail, MapPin, Phone, Package, Star, Store } from "lucide-react";
import { trpc } from "@/lib/trpc";

function formatPrice(value: number) {
  return `₲${(value / 1000).toFixed(0)}k`;
}

export default function SellerStore() {
  const [, params] = useRoute("/seller/:id");
  const sellerId = Number(params?.id);
  const { data: store, isLoading, isError } = trpc.stores.getById.useQuery(
    { sellerId },
    { enabled: Number.isInteger(sellerId) && sellerId > 0 }
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main>
        <section className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <Link href="/sellers">
              <a className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white mb-8">
                <ArrowLeft className="h-4 w-4" /> Volver al Directorio de Tiendas
              </a>
            </Link>

            {store ? (
              <div className="flex flex-col md:flex-row md:items-end gap-6 pb-8">
                <div className="h-28 w-28 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden text-5xl">
                  {store.profile.logoUrl ? (
                    <img src={store.profile.logoUrl} alt={`Logo de ${store.profile.businessName}`} className="h-full w-full object-cover" />
                  ) : (
                    <Store className="h-12 w-12 text-blue-200" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h1 className="text-3xl md:text-5xl font-bold">{store.profile.businessName}</h1>
                    {store.profile.isVerified === 1 && <Badge className="bg-emerald-500 hover:bg-emerald-500">Verificada</Badge>}
                  </div>
                  <p className="text-slate-300 max-w-2xl">{store.profile.businessDescription || "Descubre los productos disponibles de esta tienda MiPyME."}</p>
                  <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-300">
                    {store.profile.businessCategory && <span>{store.profile.businessCategory}</span>}
                    {store.profile.city && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{store.profile.city}</span>}
                    <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />{store.profile.rating ? (store.profile.rating / 10).toFixed(1) : "Nueva"}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12"><h1 className="text-3xl font-bold">Cargando tienda...</h1></div>
            )}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 py-10">
          {isLoading && <div className="py-20 text-center text-slate-500">Cargando productos de la tienda...</div>}
          {isError && <div className="py-20 text-center"><h2 className="text-2xl font-bold mb-2">No pudimos cargar esta tienda</h2><p className="text-slate-600 mb-6">Intenta nuevamente o vuelve al directorio.</p><Link href="/sellers"><a><Button>Volver al directorio</Button></a></Link></div>}
          {!isLoading && !isError && !store && <div className="py-20 text-center"><h2 className="text-2xl font-bold mb-2">Tienda no encontrada</h2><p className="text-slate-600 mb-6">Esta tienda puede no estar disponible actualmente.</p><Link href="/sellers"><a><Button>Volver al directorio</Button></a></Link></div>}

          {store && !isLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1">
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <h2 className="font-bold text-lg">Información de la tienda</h2>
                    {store.profile.phone && <p className="flex gap-3 text-sm text-slate-600"><Phone className="h-4 w-4 text-blue-600" />{store.profile.phone}</p>}
                    {store.profile.email && <p className="flex gap-3 text-sm text-slate-600 break-all"><Mail className="h-4 w-4 text-blue-600" />{store.profile.email}</p>}
                    {store.profile.city && <p className="flex gap-3 text-sm text-slate-600"><MapPin className="h-4 w-4 text-blue-600" />{store.profile.city}{store.profile.country ? `, ${store.profile.country}` : ""}</p>}
                    {store.profile.website && <a href={store.profile.website.startsWith("http") ? store.profile.website : `https://${store.profile.website}`} target="_blank" rel="noopener noreferrer" className="flex gap-3 text-sm text-blue-600 hover:underline"><Globe className="h-4 w-4" />Sitio web</a>}
                  </CardContent>
                </Card>
              </aside>

              <section className="lg:col-span-3">
                <div className="flex items-center justify-between mb-6">
                  <div><h2 className="text-2xl font-bold">Productos de la tienda</h2><p className="text-slate-600">{store.products.length} productos disponibles en línea</p></div>
                  <Package className="h-7 w-7 text-blue-600" />
                </div>
                {store.products.length === 0 ? (
                  <Card><CardContent className="py-16 text-center"><Package className="h-12 w-12 mx-auto mb-4 text-slate-300" /><h3 className="text-xl font-semibold mb-2">Aún no hay productos publicados</h3><p className="text-slate-600">Esta tienda todavía no tiene productos activos en línea.</p></CardContent></Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {store.products.map((product) => (
                      <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                        <Link href={`/product/${product.id}`}>
                          <a className="block">
                            <div className="h-44 bg-white flex items-center justify-center text-6xl overflow-hidden">
                              {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" /> : <Package className="h-16 w-16 text-blue-200" />}
                            </div>
                            <CardContent className="p-5"><p className="font-semibold line-clamp-2 min-h-12">{product.name}</p><p className="text-xl font-bold text-blue-600 mt-3">{formatPrice(product.price)}</p><p className="text-sm text-slate-500 mt-2">{product.stock && product.stock > 0 ? `${product.stock} disponibles` : "Consultar disponibilidad"}</p></CardContent>
                          </a>
                        </Link>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
