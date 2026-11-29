import { apiClient } from './api.client.js';
import type { LoginRequest, LoginResponse, UsuarioAuth } from '../types/auth.types.js';

export const authService = {
  async login(credenciales: LoginRequest): Promise<LoginResponse> {
    return apiClient<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credenciales),
    });
  },

  async obtenerPerfil(): Promise<UsuarioAuth> {
    return apiClient<UsuarioAuth>('/auth/perfil');
  },
};
