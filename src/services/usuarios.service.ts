import { apiClient } from "./api.client.js";
import type { Usuario, ActualizarUsuarioRequest } from "../types/usuario.types.js";
import type { RespuestaPaginada, PaginacionParams } from "../types/paginacion.types.js";

export const usuariosService = {
  async getUsuarios(params?: PaginacionParams, signal?: AbortSignal): Promise<RespuestaPaginada<Usuario>> {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    const qs = query.toString() ? `?${query.toString()}` : "";
    return apiClient<RespuestaPaginada<Usuario>>(`/admin/usuarios${qs}`, { signal });
  },

  async getUsuarioById(id: number): Promise<Usuario> {
    return apiClient<Usuario>(`/admin/usuarios/${id}`);
  },

  async actualizarUsuario(id: number, data: ActualizarUsuarioRequest): Promise<Usuario> {
    return apiClient<Usuario>(`/admin/usuarios/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async eliminarUsuario(id: number): Promise<Usuario> {
    return apiClient<Usuario>(`/admin/usuarios/${id}`, {
      method: "DELETE",
    });
  },
};
