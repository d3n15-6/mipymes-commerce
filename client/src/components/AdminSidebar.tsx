import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  LayoutDashboard,
  LogOut,
  PackageSearch,
  Receipt,
  Shield,
  ShieldCheck,
  Store,
  Tags,
  Truck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { useLocation } from "wouter";

type AdminSection = { id: string; label: string; icon: LucideIcon; href?: string };

// Sección pedida desde otra pantalla: se muestra cuando el panel termina de cargar.
let pendingSection: string | null = null;
type AdminGroup = { label: string; sections: AdminSection[] };
type AdminSidebarProps = {
  adminLevel: string;
  user: { name?: string | null; email?: string | null };
  onLogout: () => void;
};

const roleLabels: Record<string, string> = {
  superadmin: "Superadministrador",
  moderator: "Moderador",
  analyst: "Analista",
};

export default function AdminSidebar({ adminLevel, user, onLogout }: AdminSidebarProps) {
  const [activeSection, setActiveSection] = useState("admin-overview");
  const { setOpenMobile } = useSidebar();
  const [location, setLocation] = useLocation();
  const groups = useMemo<AdminGroup[]>(() => [
    {
      label: "PLATAFORMA",
      sections: [
        { id: "admin-overview", label: "Resumen operativo", icon: LayoutDashboard },
        { id: "admin-alerts", label: "Alertas", icon: AlertTriangle },
        { id: "admin-moderation", label: "Moderación", icon: Shield },
        { id: "admin-carriers", label: "Transportistas", icon: Truck },
      ],
    },
    ...(adminLevel === "superadmin" ? [{
      label: "ADMINISTRACIÓN",
      sections: [
        { id: "admin-access", label: "Administradores y permisos", icon: Users },
        { id: "admin-categories", label: "Categorías globales", icon: Tags },
        { id: "admin-catalog", label: "Catálogo maestro", icon: PackageSearch },
        { id: "admin-payments", label: "Historial de Pagos", icon: Receipt, href: "/admin/payments" },
      ],
    }] : []),
  ], [adminLevel]);
  const sectionIds = groups.flatMap(group => group.sections.map(section => section.id));

  useEffect(() => {
    const observed = new Set<HTMLElement>();
    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-12% 0px -72% 0px", threshold: 0 });
    const observeTargets = () => {
      sectionIds.forEach(id => {
        const target = document.getElementById(id);
        if (target && !observed.has(target)) {
          observed.add(target);
          observer.observe(target);
          if (id === pendingSection) {
            pendingSection = null;
            setActiveSection(id);
            target.scrollIntoView({ block: "start" });
          }
        }
      });
    };
    observeTargets();
    const mutations = new MutationObserver(observeTargets);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, [sectionIds.join("|")]);

  const goToSection = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setOpenMobile(false);
  };

  const openSection = (section: AdminSection) => {
    if (section.href) setLocation(section.href);
    else if (document.getElementById(section.id)) return goToSection(section.id);
    else {
      pendingSection = section.id;
      setLocation("/admin");
    }
    setOpenMobile(false);
  };
  const isCurrent = (section: AdminSection) =>
    section.href ? location === section.href : location !== "/admin/payments" && activeSection === section.id;

  const goToMarketplace = () => {
    setLocation("/");
    setOpenMobile(false);
  };

  const initials = (user.name || user.email || "Admin").trim().slice(0, 1).toUpperCase();

  return <Sidebar collapsible="icon" className="border-r border-slate-200 bg-white">
    <SidebarHeader className="px-4 pb-4 pt-5 group-data-[collapsible=icon]:px-2">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-bold tracking-tight text-slate-950">MiPyMEs Market</p>
          <p className="truncate text-xs text-slate-500">Centro de control</p>
        </div>
      </div>
      <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 group-data-[collapsible=icon]:hidden">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-700">Acceso actual</p>
        <p className="mt-0.5 truncate text-xs font-medium text-blue-950">{roleLabels[adminLevel] || "Administrador"}</p>
      </div>
    </SidebarHeader>

    <SidebarSeparator />
    <SidebarContent className="gap-1 px-2 py-3">
      {groups.map(group => <SidebarGroup key={group.label} className="p-0">
        <SidebarGroupLabel className="px-3 text-[10px] font-semibold tracking-[0.14em] text-slate-400 group-data-[collapsible=icon]:-mt-8">
          {group.label}
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {group.sections.map(section => <SidebarMenuItem key={section.id}>
              <SidebarMenuButton
                type="button"
                isActive={isCurrent(section)}
                tooltip={section.label}
                onClick={() => openSection(section)}
                className="h-10 rounded-lg px-3 text-slate-600 data-[active=true]:bg-blue-50 data-[active=true]:text-blue-800 data-[active=true]:shadow-sm"
                aria-current={isCurrent(section) ? "location" : undefined}
              >
                <section.icon className="h-4 w-4" />
                <span>{section.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>)}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>)}
    </SidebarContent>

    <SidebarSeparator />
    <SidebarFooter className="gap-2 p-3 group-data-[collapsible=icon]:px-2">
      <div className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700" aria-hidden="true">{initials}</div>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-medium text-slate-900">{user.name || "Administrador"}</p>
          <p className="truncate text-xs text-slate-500">{user.email || roleLabels[adminLevel] || "Cuenta administrativa"}</p>
        </div>
      </div>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton type="button" tooltip="Ver marketplace" onClick={goToMarketplace} className="h-9 rounded-lg px-3 text-slate-600">
            <Store className="h-4 w-4" /><span>Ver marketplace</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton type="button" tooltip="Cerrar sesión" onClick={onLogout} className="h-9 rounded-lg px-3 text-slate-600 hover:bg-red-50 hover:text-red-700">
            <LogOut className="h-4 w-4" /><span>Cerrar sesión</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  </Sidebar>;
}
