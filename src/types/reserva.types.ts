import type { Plaza } from './plaza.types.js';
import type { Usuario } from './usuario.types.js';

export type EstadoReserva = 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA' | 'COMPLETADA';

export interface Reserva {
  requierePago?: boolean;
  id: number;
  usuarioId: number;
  usuario?: Usuario;
  plazaId: number;
  plaza?: Plaza;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoReserva;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface ActualizarEstadoReservaRequest {
  estado: EstadoReserva;
}
