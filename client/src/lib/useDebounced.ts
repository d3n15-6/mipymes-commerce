import { useEffect, useState } from "react";

/** Devuelve el valor después de que deja de cambiar durante `delay` ms (evita una consulta por cada tecla). */
export function useDebounced<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
