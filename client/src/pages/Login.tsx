import { useEffect, useState } from "react";
import { ArrowLeft, Check, LogIn, ShieldCheck, Sparkles, Store, UserRound } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";

const benefits = [
  "Compra a negocios locales verificados",
  "Administra tus pedidos y favoritos en un solo lugar",
  "Vende tus productos con herramientas pensadas para MiPyMEs",
];

export default function Login() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const [roleChoice, setRoleChoice] = useState<"buyer" | "seller">(() => {
    try {
      return localStorage.getItem("mipymes-login-role") === "seller" ? "seller" : "buyer";
    } catch {
      return "buyer";
    }
  });

  useEffect(() => {
    if (!user) return;
    if (user.role === "seller") navigate("/seller-dashboard");
    else if (user.role === "admin") navigate("/admin-dashboard");
    else if (user.role === "buyer") navigate("/");
    else navigate("/register");
  }, [navigate, user]);

  const handleLogin = () => {
    try {
      localStorage.setItem("mipymes-login-role", roleChoice);
      if (roleChoice === "seller") sessionStorage.setItem("mipymes-wants-seller", "1");
      else sessionStorage.removeItem("mipymes-wants-seller");
    } catch {}
    startLogin();
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-950/30 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 p-10 text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="relative">
              <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                Volver al marketplace
              </Link>

              <div className="mt-20 max-w-md">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Hecho para lo local
                </div>
                <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
                  Todo lo que buscas. Más cerca de ti.
                </h1>
                <p className="mt-6 text-base leading-7 text-slate-300">
                  Conecta con productos, servicios y negocios paraguayos que hacen crecer nuestra comunidad.
                </p>
              </div>
            </div>

            <div className="relative grid gap-4 text-sm text-slate-200">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-200">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
            <div className="mx-auto w-full max-w-md">
              <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-slate-950 lg:hidden">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                  <Store className="h-4 w-4" />
                </span>
                MiPyMEs Market
              </Link>

              <div className="mt-10 lg:mt-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <LogIn className="h-5 w-5" />
                </div>
                <p className="mt-7 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">Bienvenido de nuevo</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Inicia sesión en tu cuenta</h2>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Elige cómo utilizarás MiPyMEs Market. Después de autenticarte, el sistema abrirá automáticamente tu espacio según el perfil real de tu cuenta.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tipo de acceso">
                <button type="button" onClick={() => setRoleChoice("buyer")} className={`rounded-2xl border p-4 text-left transition ${roleChoice === "buyer" ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-white hover:bg-slate-50"}`} aria-pressed={roleChoice === "buyer"}>
                  <UserRound className={`h-5 w-5 ${roleChoice === "buyer" ? "text-blue-600" : "text-slate-500"}`} />
                  <span className="mt-2 block text-sm font-semibold text-slate-900">Soy Cliente</span>
                  <span className="mt-1 block text-xs text-slate-500">Comprar y seguir mis pedidos</span>
                </button>
                <button type="button" onClick={() => setRoleChoice("seller")} className={`rounded-2xl border p-4 text-left transition ${roleChoice === "seller" ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-white hover:bg-slate-50"}`} aria-pressed={roleChoice === "seller"}>
                  <Store className={`h-5 w-5 ${roleChoice === "seller" ? "text-blue-600" : "text-slate-500"}`} />
                  <span className="mt-2 block text-sm font-semibold text-slate-900">Soy Vendedor</span>
                  <span className="mt-1 block text-xs text-slate-500">Administrar mi tienda</span>
                </button>
              </div>

              <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Acceso seguro</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      No almacenamos contraseñas. Manus gestiona tu autenticación y protege tu sesión.
                    </p>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                className="mt-6 h-12 w-full rounded-xl bg-blue-600 text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 active:scale-[0.98]"
                onClick={handleLogin}
                disabled={loading}
              >
                {loading ? "Comprobando sesión..." : "Continuar con Manus"}
                {!loading && <ArrowLeft className="ml-2 h-4 w-4 rotate-180" />}
              </Button>

              <p className="mt-6 text-center text-sm text-slate-500">
                ¿Aún no tienes una cuenta?{" "}
                <Link href="/register" className="font-semibold text-blue-600 transition-colors hover:text-blue-700">
                  Regístrate aquí
                </Link>
              </p>

              <p className="mt-10 text-center text-xs leading-5 text-slate-400">
                Al continuar, aceptas los términos de uso y la política de privacidad de MiPyMEs Market.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
