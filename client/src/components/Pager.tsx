import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type PagerProps = { page: number; pageCount: number; total: number; pageSize: number; onPage: (page: number) => void; noun?: string; busy?: boolean; onPageSize?: (size: number) => void };

/** Controles de paginación: "Mostrando 21–40 de 377" con botones Anterior y Siguiente. */
export default function Pager({ page, pageCount, total, pageSize, onPage, noun = "resultados", busy, onPageSize }: PagerProps) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t pt-4 text-sm text-slate-600 sm:flex-row" aria-label="Paginación">
      <span>Mostrando {from}–{to} de {total} {noun}</span>
      {onPageSize && (
        <label className="flex items-center gap-2">Por página
          <select className="rounded-md border px-2 py-1" value={pageSize} onChange={event => onPageSize(Number(event.target.value))}>
            {[20, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      )}
      {pageCount > 1 && (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || busy} onClick={() => onPage(page - 1)}><ChevronLeft className="mr-1 h-4 w-4" />Anterior</Button>
          <span className="min-w-24 text-center">Página {page} de {pageCount}</span>
          <Button variant="outline" size="sm" disabled={page >= pageCount || busy} onClick={() => onPage(page + 1)}>Siguiente<ChevronRight className="ml-1 h-4 w-4" /></Button>
        </div>
      )}
    </div>
  );
}
