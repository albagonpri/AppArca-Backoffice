import { apiClient } from "./api.client.js";
import type { Plaza, ActualizarPlazaRequest } from "../types/plaza.types.js";
import type { RespuestaPaginada, PaginacionParams } from "../types/paginacion.types.js";

export const plazasService = {
  async getPlazas(params?: PaginacionParams, signal?: AbortSignal): Promise<RespuestaPaginada<Plaza>> {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    const qs = query.toString() ? `?${query.toString()}` : "";
    return apiClient<RespuestaPaginada<Plaza>>(`/admin/plazas${qs}`, { signal });
  },

  async getPlazaById(id: number): Promise<Plaza> {
    return apiClient<Plaza>(`/admin/plazas/${id}`);
  },

  async actualizarPlaza(id: number, data: ActualizarPlazaRequest): Promise<Plaza> {
    return apiClient<Plaza>(`/admin/plazas/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async eliminarPlaza(id: number): Promise<Plaza> {
    return apiClient<Plaza>(`/admin/plazas/${id}`, {
      method: "DELETE",
    });
  },
};
