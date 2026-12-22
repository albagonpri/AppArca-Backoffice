import { apiClient } from "./api.client.js";
import type { Reserva, EstadoReserva, ActualizarEstadoReservaRequest } from "../types/reserva.types.js";
import type { RespuestaPaginada, PaginacionParams } from "../types/paginacion.types.js";

export const reservasService = {
  async getReservas(params?: PaginacionParams & { estado?: EstadoReserva }, signal?: AbortSignal): Promise<RespuestaPaginada<Reserva>> {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.estado) query.append("estado", params.estado);
    const qs = query.toString() ? `?${query.toString()}` : "";
    return apiClient<RespuestaPaginada<Reserva>>(`/admin/reservas${qs}`, { signal });
  },

  async getReservaById(id: number): Promise<Reserva> {
    return apiClient<Reserva>(`/admin/reservas/${id}`);
  },

  async actualizarEstadoReserva(id: number, data: ActualizarEstadoReservaRequest): Promise<Reserva> {
    return apiClient<Reserva>(`/admin/reservas/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async eliminarReserva(id: number): Promise<Reserva> {
    return apiClient<Reserva>(`/admin/reservas/${id}`, {
      method: "DELETE",
    });
  },
};
