import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Bell, ChevronDown, Heart, Menu, Search, ShoppingCart, Star, Store, UserRound, X } from "lucide-react";
import { trpc } from "@/lib/trpc";


const linkClass = "whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { data: cartItems = [] } = trpc.cart.getItems.useQuery(undefined, { enabled: Boolean(user) });
  const { data: unreadNotifications = 0 } = trpc.notifications.unreadCount.useQuery(undefined, { enabled: !!user });
  const [isOpen, setIsOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const { data: categories = [] } = trpc.products.getCategories.useQuery();
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="bg-slate-950 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <span>Envíos a todo Paraguay</span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">Compra local, apoya a tu comunidad</span>
            {user ? <><span className="hidden md:inline">Hola, {user.name}</span><button onClick={() => logout()} className="font-medium text-white hover:text-blue-300">Cerrar sesión</button></> : <Link href="/login" className="font-medium text-white hover:text-blue-300">Iniciar sesión</Link>}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[76px] items-center justify-between gap-3 lg:gap-6">
          <Link href="/" className="flex shrink-0 items-center gap-2 text-slate-950" aria-label="MiPyMEs Market, inicio">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm"><Store className="h-5 w-5" /></span>
            <span className="hidden text-lg font-extrabold tracking-tight sm:block lg:text-xl">MiPyMEs <span className="text-blue-700">Market</span></span>
          </Link>

          <div className="hidden min-w-0 flex-1 md:block lg:max-w-2xl">
            <div className="relative">
              <Input type="search" placeholder="Buscar productos, negocios..." aria-label="Buscar productos y negocios" className="h-11 w-full rounded-xl border-slate-200 bg-slate-50 pl-4 pr-12 text-sm focus-visible:bg-white" />
              <button aria-label="Buscar" className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white transition-colors hover:bg-blue-800"><Search className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link href="/reviews" className="hidden items-center gap-1.5 rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-blue-700 lg:flex"><Star className="h-5 w-5" /><span className="text-sm font-medium">Reseñas</span></Link>
            <IconAction href="/wishlist" label="Favoritos"><Heart className="h-5 w-5" /></IconAction>
            {user && <IconAction href="/notifications" label="Notificaciones" count={unreadNotifications}><Bell className="h-5 w-5" /></IconAction>}
            <IconAction href="/cart" label="Carrito" count={cartCount}><ShoppingCart className="h-5 w-5" /></IconAction>
            <button onClick={() => setIsOpen(!isOpen)} className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden" aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}>{isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>

        <div className="pb-3 md:hidden"><SearchBox /></div>

        <nav className="hidden items-center gap-1 overflow-x-auto border-t border-slate-100 py-2 md:flex" aria-label="Navegación principal">
          <div className="relative shrink-0" onMouseEnter={() => setShowCategories(true)} onMouseLeave={() => setShowCategories(false)}>
            <button onClick={() => setShowCategories(!showCategories)} className={`${linkClass} flex items-center gap-1.5`}><span>Categorías</span><ChevronDown className="h-4 w-4" /></button>
            {showCategories && <div className="absolute left-0 top-full z-50 mt-1 grid w-[420px] grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">{categories.map((category) => <Link key={category.id} href={`/catalog?category=${category.id}`} onClick={() => setShowCategories(false)} className="rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700">{category.name}</Link>)}</div>}
          </div>
          <Link href="/catalog" className={linkClass}>Catálogo</Link>
          <Link href="/sellers" className={linkClass}>Directorio de tiendas</Link>
          {user && <><Link href="/profile" className={linkClass}><UserRound className="mr-1 inline h-4 w-4" />Mi perfil</Link><Link href="/orders" className={linkClass}>Mis órdenes</Link></>}
          {user?.role === "seller" && <><Link href="/seller-dashboard" className={linkClass}>Panel de vendedor</Link><Link href="/payment-settings" className={linkClass}>Configurar pagos</Link></>}
          {user && user.role !== "seller" && user.role !== "admin" && user.role !== "driver" && <Link href="/register" className={linkClass}>Vender</Link>}{user && user.role !== "seller" && user.role !== "admin" && <Link href="/driver-portal" className={linkClass}>{user.role === "driver" ? "Mis entregas" : "Soy repartidor"}</Link>}
          {!user && <Link href="/register" className={linkClass}>Vender</Link>}
        </nav>
      </div>

      {isOpen && <div className="border-t border-slate-200 bg-white md:hidden"><div className="mx-auto grid max-w-7xl gap-1 px-4 py-3 sm:px-6"><p className="px-2.5 pb-1 text-xs font-bold uppercase tracking-wider text-slate-400">Categorías</p>{categories.map((category) => <Link key={category.id} href={`/catalog?category=${category.id}`} onClick={() => setIsOpen(false)} className={linkClass}>{category.name}</Link>)}<div className="my-2 border-t border-slate-100" /><Link href="/catalog" className={linkClass}>Catálogo</Link><Link href="/sellers" className={linkClass}>Directorio de tiendas</Link><Link href="/reviews" className={linkClass}>Reseñas</Link><Link href="/wishlist" className={linkClass}>Mis favoritos</Link>{user && <Link href="/profile" className={linkClass}>Mi perfil</Link>}{user && <Link href="/orders" className={linkClass}>Mis órdenes</Link>}{user?.role === "seller" && <><Link href="/seller-dashboard" className={linkClass}>Panel de vendedor</Link><Link href="/payment-settings" className={linkClass}>Configurar pagos</Link></>}{user && user.role !== "seller" && user.role !== "admin" && user.role !== "driver" && <Link href="/register" className={linkClass}>Vender</Link>}{user && user.role !== "seller" && user.role !== "admin" && <Link href="/driver-portal" className={linkClass}>{user.role === "driver" ? "Mis entregas" : "Soy repartidor"}</Link>}{!user && <Link href="/register" className={linkClass}>Vender</Link>}</div></div>}
    </header>
  );
}

function SearchBox() {
  return <div className="relative"><Input type="search" placeholder="Buscar productos, negocios..." aria-label="Buscar productos y negocios" className="h-10 w-full rounded-xl border-slate-200 bg-slate-50 pl-4 pr-11" /><Search className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" /></div>;
}

function IconAction({ href, label, count, children }: { href: string; label: string; count?: number; children: ReactNode }) {
  return <Link href={href} className="relative rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-blue-700" aria-label={label}>{children}{count !== undefined && count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-700 px-1 text-[10px] font-bold text-white">{count > 9 ? "9+" : count}</span>}</Link>;
}
