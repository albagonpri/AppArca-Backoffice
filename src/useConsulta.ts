import { useEffect, useMemo, useState } from "react";
import type {
  PaginacionParams,
  RespuestaPaginada,
} from "./types/paginacion.types.js";

// Sólo la consulta que sigue activa puede publicar datos o errores.
export function useConsulta<T>(
  cargar: (signal: AbortSignal) => Promise<T>,
  version = 0,
) {
  const [resultado, guardar] = useState<{
    consulta: typeof cargar;
    version: number;
    datos?: T;
    fallo?: Error;
  }>();
  useEffect(() => {
    const control = new AbortController();
    const { signal } = control;
    // Un montaje descartado por StrictMode no llega a iniciar la petición.
    queueMicrotask(async () => {
      if (signal.aborted) return;
      try {
        const datos = await cargar(signal);
        if (!signal.aborted) guardar({ consulta: cargar, version, datos });
      } catch (e) {
        if (!signal.aborted)
          guardar({
            consulta: cargar,
            version,
            fallo: e instanceof Error ? e : new Error(),
          });
      }
    });
    return () => control.abort();
  }, [cargar, version]);
  return resultado?.consulta === cargar && resultado.version === version
    ? resultado
    : undefined;
}

export function useListado<T extends { id: number }>(
  obtener: (
    params: PaginacionParams,
    signal: AbortSignal,
  ) => Promise<RespuestaPaginada<T>>,
) {
  const [consulta, cambiar] = useState({ page: 1, limit: 10, revision: 0 });
  const [seleccion, seleccionar] = useState<number | null>(null);
  const cargar = useMemo(
    () => (signal: AbortSignal) =>
      obtener({ page: consulta.page, limit: consulta.limit }, signal),
    [consulta, obtener],
  );
  const resultado = useConsulta(cargar);
  const filas = resultado?.datos?.data ?? [];
  const meta = resultado?.datos?.meta;
  const cambiarPagina = (page: number, limit = consulta.limit) => {
    if (page === consulta.page && limit === consulta.limit) return;
    seleccionar(null);
    cambiar({ page, limit, revision: consulta.revision + 1 });
  };
  return {
    filas,
    seleccionada: filas.find((f) => f.id === seleccion) ?? null,
    seleccionar: (fila: T | null) => seleccionar(fila?.id ?? null),
    currentPage: meta?.page ?? consulta.page,
    totalItems: meta?.total ?? 0,
    totalPages: meta?.totalPages ?? 1,
    pageSize: consulta.limit,
    isLoading: !resultado,
    fallo: resultado?.fallo,
    handlePageChange: (page: number) => cambiarPagina(page),
    handlePageSizeChange: (limit: number) => cambiarPagina(1, limit),
    recargar(page: number, id?: number) {
      seleccionar(id ?? null);
      cambiar((actual) => ({ ...actual, page, revision: actual.revision + 1 }));
    },
  };
}
