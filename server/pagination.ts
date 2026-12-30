import { z } from "zod";

export const DEFAULT_PAGE_SIZE = 20;

/** Parámetros comunes de paginación para los listados del servidor. */
export const pagingInput = {
  page: z.number().int().min(1).max(100000).default(1),
  pageSize: z.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
};

/** Calcula la página real (si piden una que ya no existe, por ejemplo tras borrar, se devuelve la última). */
export function pageWindow(total: number, page: number, pageSize: number) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  return { total, page: current, pageSize, pageCount, offset: (current - 1) * pageSize };
}

/** Texto para LIKE con los comodines del usuario (% y _) escapados. */
export const likeValue = (text: string) => `%${text.trim().replace(/[\\%_]/g, match => `\\${match}`)}%`;

export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number; pageCount: number };
