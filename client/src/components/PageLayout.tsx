import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/** Estructura común de las páginas de texto: encabezado, contenido legible y pie. */
export default function PageLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
        <div className="mt-8 space-y-8 leading-relaxed text-slate-700">{children}</div>
      </main>
      <Footer />
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="space-y-3"><h2 className="text-xl font-semibold text-slate-900">{title}</h2>{children}</section>;
}

export function List({ items }: { items: ReactNode[] }) {
  return <ul className="list-disc space-y-1.5 pl-6">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>;
}
