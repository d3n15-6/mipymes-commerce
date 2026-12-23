import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { ShoppingCart, Heart, Menu, X, Search, Star, Bell } from "lucide-react";
import { trpc } from "@/lib/trpc";

const categories = [
  "Electrónica",
  "Ropa y Moda",
  "Alimentos",
  "Hogar",
  "Deportes",
  "Belleza",
  "Libros",
  "Juguetes",
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { data: cartItems = [] } = trpc.cart.getItems.useQuery(undefined, { enabled: Boolean(user) });
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const { data: unreadNotifications = 0 } = trpc.notifications.unreadCount.useQuery(undefined, { enabled: !!user });
  const [isOpen, setIsOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-slate-900 text-white py-2 px-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-sm">
          <div>Envíos a todo Paraguay</div>
          <div className="flex gap-4">
            {user ? (
              <>
                <span>Hola, {user.name}</span>
                <button onClick={() => logout()} className="hover:underline">
                  Cerrar sesión
                </button>
              </>
            ) : (
              <Link href="/login" className="hover:underline">
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/">
            <a className="text-2xl font-bold text-slate-900 hover:text-slate-700">
              MiPyMEs Market
            </a>
          </Link>

          {/* Search bar - hidden on mobile */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Input
                type="text"
                placeholder="Buscar productos, negocios..."
                className="w-full pl-4 pr-10"
              />
              <Search className="absolute right-3 top-3 text-slate-400 h-4 w-4" />
            </div>
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-4">
            <Link href="/reviews">
              <a className="hidden md:flex items-center gap-1 p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900">
                <Star className="h-5 w-5" />
                <span className="text-sm">Reseñas</span>
              </a>
            </Link>
            <Link href="/wishlist">
              <a className="p-2 hover:bg-slate-100 rounded-lg relative">
                <Heart className="h-5 w-5 text-slate-600" />
              </a>
            </Link>
            {user && <Link href="/notifications"><a className="p-2 hover:bg-slate-100 rounded-lg relative" aria-label="Notificaciones"><Bell className="h-5 w-5 text-slate-600" />{unreadNotifications > 0 && <span className="absolute top-0 right-0 bg-blue-600 text-white text-xs rounded-full min-w-5 h-5 px-1 flex items-center justify-center">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}</a></Link>}
            <Link href="/cart">
              <a className="p-2 hover:bg-slate-100 rounded-lg relative">
                <ShoppingCart className="h-5 w-5 text-slate-600" />
                {cartCount > 0 && <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{cartCount}</span>}
              </a>
            </Link>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 hover:bg-slate-100 rounded-lg"
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden mt-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Buscar..."
              className="w-full pl-4 pr-10"
            />
            <Search className="absolute right-3 top-3 text-slate-400 h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Categories bar */}
      <div className="border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-6 overflow-x-auto">
            <div
              className="relative group"
              onMouseEnter={() => setShowCategories(true)}
              onMouseLeave={() => setShowCategories(false)}
            >
              <button className="font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap">
                Categorías
              </button>

              {/* Megamenu */}
              {showCategories && (
                <div className="absolute left-0 top-full bg-white border border-slate-200 rounded-lg shadow-lg p-6 grid grid-cols-4 gap-4 w-96 mt-0">
                  {categories.map((cat) => (
                    <Link key={cat} href={`/catalog?category=${cat}`}>
                      <a className="text-slate-700 hover:text-slate-900 hover:font-medium">
                        {cat}
                      </a>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/catalog" className="text-slate-700 hover:text-slate-900 whitespace-nowrap">
              Catálogo
            </Link>

            <Link href="/sellers">
              <a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">
                Directorio de Tiendas
              </a>
            </Link>

            {user ? (
              <>
                <Link href="/profile">
                  <a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">
                    Mi Perfil
                  </a>
                </Link>
                <Link href="/orders">
                  <a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">
                    Mis Órdenes
                  </a>
                </Link>
                {user.role !== "seller" && user.role !== "admin" && (
                  <Link href="/register">
                    <a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">Vender</a>
                  </Link>
                )}
                {user.role === "seller" && (
                  <>
                    <Link href="/seller-dashboard">
                      <a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">
                        Panel de Vendedor
                      </a>
                    </Link>
                    <Link href="/payment-settings">
                      <a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">
                        Configurar Pagos
                      </a>
                    </Link>
                  </>
                )}
                {user.role !== "admin" && user.role !== "seller" && <Link href="/driver-portal"><a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">{user.role === "driver" ? "Mis Entregas" : "Soy repartidor"}</a></Link>}
              </>
            ) : (
              <Link href="/register">
                <a className="text-slate-700 hover:text-slate-900 whitespace-nowrap">
                  Vender
                </a>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-4 space-y-3">
            {categories.map((cat) => (
              <Link key={cat} href={`/catalog?category=${cat}`}>
                <a className="block text-slate-700 hover:text-slate-900 py-2">
                  {cat}
                </a>
              </Link>
            ))}
            <Link href="/catalog">
              <a className="block text-slate-700 hover:text-slate-900 py-2">
                Catálogo
              </a>
            </Link>
            <Link href="/sellers">
              <a className="block text-slate-700 hover:text-slate-900 py-2">
                Directorio de Tiendas
              </a>
            </Link>
            <Link href="/reviews">
              <a className="block text-slate-700 hover:text-slate-900 py-2">
                Reseñas
              </a>
            </Link>
            <Link href="/wishlist">
              <a className="block text-slate-700 hover:text-slate-900 py-2">
                Mis Favoritos
              </a>
            </Link>
            {user && (
              <>
                <Link href="/orders">
                  <a className="block text-slate-700 hover:text-slate-900 py-2">
                    Mis Órdenes
                  </a>
                </Link>
                <Link href="/notifications">
                  <a className="block text-slate-700 hover:text-slate-900 py-2">
                    Notificaciones{unreadNotifications > 0 ? ` (${unreadNotifications})` : ""}
                  </a>
                </Link>
                {user.role !== "seller" && user.role !== "admin" && (
                  <Link href="/register">
                    <a className="block text-slate-700 hover:text-slate-900 py-2">Vender</a>
                  </Link>
                )}
                {user.role === "seller" && (
                  <Link href="/seller-dashboard">
                    <a className="block text-slate-700 hover:text-slate-900 py-2">Panel de Vendedor</a>
                  </Link>
                )}
                {user.role === "seller" && (
                  <Link href="/payment-settings">
                    <a className="block text-slate-700 hover:text-slate-900 py-2">
                      Configurar Pagos
                    </a>
                  </Link>
                )}
                {user.role !== "admin" && user.role !== "seller" && <Link href="/driver-portal"><a className="block text-slate-700 hover:text-slate-900 py-2">{user.role === "driver" ? "Mis Entregas" : "Soy repartidor"}</a></Link>}
              </>
            )}
            {!user && (
              <Link href="/register">
                <a className="block text-slate-700 hover:text-slate-900 py-2">
                  Vender
                </a>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
