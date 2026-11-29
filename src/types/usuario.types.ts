export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  esAdmin: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface ActualizarUsuarioRequest {
  nombre?: string;
  correo?: string;
}
