export interface LoginRequest {
  correo: string;
  contrasena: string;
}

export interface UsuarioAuth {
  id: number;
  nombre: string;
  correo: string;
  esAdmin: boolean;
}

export interface LoginResponse {
  token: string;
  usuario: UsuarioAuth;
}
