import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "wouter";
import { Bell, ChevronDown, Heart, Menu, Search, ShoppingCart, Store, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

type Role = "buyer" | "seller" | "driver" | "admin" | "user" | string;
type Entry = { label: string; href: string };

const linkClass = "whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm text-slate-600 transition-colors hover:text-blue-700";

/** Cada cuenta solo ve el panel que le corresponde. La administración no aparece en la tienda. */
function accountEntries(role: Role | undefined, hasDriverInvitation: boolean): Entry[] {
  const entries: Entry[] = [];
  if (role === "seller") entries.push({ label: "Panel de vendedor", href: "/seller-dashboard" }, { label: "Configurar pagos", href: "/payment-settings" });
  if (role === "buyer") entries.push({ label: "Panel de comprador", href: "/orders" });
  if (role === "driver") entries.push({ label: "Panel de repartidor", href: "/driver-portal" });
  if (role === "user") entries.push({ label: "Completar mi perfil", href: "/register" });
  if (hasDriverInvitation) entries.push({ label: "Invitación de reparto", href: "/driver-portal" });
  if (role) entries.push({ label: "Mi perfil", href: "/profile" });
  return entries;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const role = user?.role as Role | undefined;
  const [, navigate] = useLocation();
  const [params] = useSearchParams();
  const { data: cartItems = [] } = trpc.cart.getItems.useQuery(undefined, { enabled: Boolean(user) });
  const { data: unread = 0 } = trpc.notifications.unreadCount.useQuery(undefined, { enabled: Boolean(user) });
  const { data: categories = [] } = trpc.products.getCategories.useQuery();
  const { data: invitations = [] } = trpc.delivery.myInvitations.useQuery(undefined, { enabled: role === "buyer" || role === "user" });
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const canSell = !user || role === "buyer" || role === "user";
  const entries = accountEntries(role, invitations.length > 0);

  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [term, setTerm] = useState(params.get("q") ?? "");
  const [searchCategory, setSearchCategory] = useState(params.get("category") ?? "");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenu(false); };
    const esc = (event: KeyboardEvent) => { if (event.key === "Escape") { setMenu(false); setDrawer(false); } };
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", esc); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [drawer]);

  const search = (event: React.FormEvent) => {
    event.preventDefault();
    const query = new URLSearchParams();
    if (term.trim()) query.set("q", term.trim());
    if (searchCategory) query.set("category", searchCategory);
    navigate(`/catalog${query.toString() ? `?${query}` : ""}`);
    setDrawer(false);
  };
  const signOut = async () => { setMenu(false); setDrawer(false); await logout(); };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="bg-slate-900 text-xs text-slate-100">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-3 px-4">
          <span className="font-medium">Envíos a todo Paraguay</span>
          <span className="hidden text-slate-300 sm:inline">Compra local, apoya a tu comunidad</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:px-4 lg:gap-5">
        <button type="button" aria-label="Abrir menú" aria-expanded={drawer} onClick={() => setDrawer(true)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"><Menu className="h-6 w-6" /></button>

        <Link href="/" aria-label="MiPyMEs Market, inicio" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-700 text-white"><Store className="h-5 w-5" /></span>
          <span className="hidden text-lg font-bold tracking-tight text-slate-900 sm:block">MiPyMEs <span className="font-normal text-slate-600">Market</span></span>
        </Link>

        <form role="search" onSubmit={search} className="flex min-w-0 flex-1 items-stretch overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-blue-700 lg:max-w-2xl">
          <select aria-label="Filtrar por categoría" value={searchCategory} onChange={event => setSearchCategory(event.target.value)} className="hidden max-w-[11rem] cursor-pointer border-r border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none sm:block">
            <option value="">Todo</option>
            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <input type="search" value={term} onChange={event => setTerm(event.target.value)} placeholder="Buscar productos por nombre..." aria-label="Buscar productos" className="min-w-0 flex-1 px-3 py-2 text-sm outline-none" />
          <button type="submit" aria-label="Buscar" className="bg-blue-700 px-3.5 text-white transition hover:bg-blue-800"><Search className="h-4 w-4" /></button>
        </form>

        <nav aria-label="Acciones de usuario" className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <IconAction href="/wishlist" label="Favoritos" className="hidden md:inline-flex"><Heart className="h-5 w-5" /></IconAction>
          {user && <IconAction href="/notifications" label="Notificaciones" count={unread} className="hidden sm:inline-flex"><Bell className="h-5 w-5" /></IconAction>}
          <IconAction href="/cart" label="Carrito" count={cartCount}><ShoppingCart className="h-5 w-5" /></IconAction>

          <div ref={menuRef} className="relative ml-1 hidden lg:block">
            {user ? (
              <>
                <button type="button" aria-expanded={menu} aria-haspopup="menu" onClick={() => setMenu(open => !open)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">Mi cuenta <ChevronDown className="h-4 w-4" /></button>
                {menu && (
                  <div role="menu" className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    <p className="truncate px-3 py-2 text-xs text-slate-500">Hola, {user.name || user.email || "bienvenido"}</p>
                    {entries.map(entry => <Link key={entry.label} href={entry.href} role="menuitem" onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">{entry.label}</Link>)}
                    <hr className="my-1 border-slate-200" />
                    <button type="button" role="menuitem" onClick={signOut} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50">Cerrar sesión</button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">Iniciar sesión</Link>
                <Link href="/register" className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800">Registrarme</Link>
              </div>
            )}
          </div>
        </nav>
      </div>

      <div className="hidden border-t border-slate-100 bg-slate-50 lg:block">
        <nav aria-label="Categorías y accesos" className="mx-auto flex h-10 max-w-7xl items-center gap-1 overflow-x-auto px-4 text-sm">
          {categories.map(category => <Link key={category.id} href={`/catalog?category=${category.id}`} className={linkClass}>{category.name}</Link>)}
          <span className="mx-2 h-4 w-px shrink-0 bg-slate-300" />
          <Link href="/catalog?ofertas=1" className={linkClass}>Ofertas</Link>
          <Link href="/sellers" className={linkClass}>Tiendas</Link>
          {canSell && <Link href="/register" className="whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-semibold text-blue-700 hover:underline">Vender ahora</Link>}
        </nav>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 lg:hidden" onClick={event => { if (event.target === event.currentTarget) setDrawer(false); }}>
          <aside aria-label="Menú" className="flex h-full w-80 max-w-[86vw] flex-col overflow-y-auto bg-white">
            <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
              <span className="font-semibold">{user ? `Hola, ${user.name || "bienvenido"}` : "Hola, inicia sesión"}</span>
              <button type="button" aria-label="Cerrar menú" onClick={() => setDrawer(false)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>

            <DrawerSection title="Mi cuenta">
              {user ? entries.map(entry => <DrawerLink key={entry.label} href={entry.href} onNavigate={() => setDrawer(false)}>{entry.label}</DrawerLink>) : <>
                <DrawerLink href="/login" onNavigate={() => setDrawer(false)}>Iniciar sesión</DrawerLink>
                <DrawerLink href="/register" onNavigate={() => setDrawer(false)}>Registrarme</DrawerLink>
              </>}
              {user && <DrawerLink href="/notifications" onNavigate={() => setDrawer(false)}>Notificaciones{unread > 0 ? ` (${unread})` : ""}</DrawerLink>}
              <DrawerLink href="/wishlist" onNavigate={() => setDrawer(false)}>Favoritos</DrawerLink>
            </DrawerSection>

            <DrawerSection title="Comprar por categoría">
              {categories.map(category => <DrawerLink key={category.id} href={`/catalog?category=${category.id}`} onNavigate={() => setDrawer(false)}>{category.name}</DrawerLink>)}
            </DrawerSection>

            <DrawerSection title="Marketplace">
              <DrawerLink href="/catalog?ofertas=1" onNavigate={() => setDrawer(false)}>Ofertas</DrawerLink>
              <DrawerLink href="/sellers" onNavigate={() => setDrawer(false)}>Tiendas</DrawerLink>
              {canSell && <DrawerLink href="/register" onNavigate={() => setDrawer(false)} strong>Vender ahora</DrawerLink>}
              <DrawerLink href="/faq" onNavigate={() => setDrawer(false)}>Preguntas frecuentes</DrawerLink>
            </DrawerSection>

            {user && <div className="mt-auto border-t border-slate-200 p-4"><button type="button" onClick={signOut} className="w-full rounded-lg border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-700">Cerrar sesión</button></div>}
          </aside>
        </div>
      )}
    </header>
  );
}

function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return <div className="border-b border-slate-100 px-2 py-3"><p className="px-3 pb-1 text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p><div className="flex flex-col">{children}</div></div>;
}

function DrawerLink({ href, onNavigate, strong, children }: { href: string; onNavigate: () => void; strong?: boolean; children: ReactNode }) {
  return <Link href={href} onClick={onNavigate} className={`rounded-lg px-3 py-2.5 text-sm hover:bg-slate-100 ${strong ? "font-semibold text-blue-700" : "text-slate-800"}`}>{children}</Link>;
}

function IconAction({ href, label, count, className = "", children }: { href: string; label: string; count?: number; className?: string; children: ReactNode }) {
  return (
    <Link href={href} aria-label={label} className={`relative h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 hover:text-blue-700 ${className || "inline-flex"}`}>
      {children}
      {count !== undefined && count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-blue-700 px-1 text-[11px] font-bold text-white">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}
