import { useTranslation } from 'react-i18next';
import { tr } from '../presentacion/idioma';
import React, { useEffect, useState } from 'react';
import { authService } from '../services/auth.service.js';
import type { UsuarioAuth } from '../types/auth.types.js';
import { AuthContext } from './useAuth.js';

const TOKEN_KEY = 'apparca_admin_token';
const USER_KEY = 'apparca_admin_user';

// Limita también la sesión persistida si una respuesta futura contiene campos de más.
function datosPublicos({ id, nombre, correo, esAdmin }: UsuarioAuth): UsuarioAuth {
  return { id, nombre, correo, esAdmin };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useTranslation();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [usuario, setUsuario] = useState<UsuarioAuth | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return datosPublicos(JSON.parse(raw));
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = () => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event('apparca_auth_change'));
  };

  useEffect(() => {
    const control = new AbortController();
    const { signal } = control;
    const verifySession = async () => {
      if (signal.aborted) return;
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const perfil = datosPublicos(await authService.obtenerPerfil(signal));
        if (signal.aborted) return;
        if (!perfil.esAdmin) {
          logout();
        } else {
          setUsuario(perfil);
          localStorage.setItem(USER_KEY, JSON.stringify(perfil));
        }
      } catch {
        if (!signal.aborted) logout();
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    };

    queueMicrotask(verifySession);

    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      control.abort();
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [token]);

  const login = async (correo: string, contrasena: string) => {
    const response = await authService.login({ correo, contrasena });

    if (!response.usuario.esAdmin) {
      throw new Error(tr('AuthContext.acceso_no_autorizado_esta_cuenta_no_dispone'));
    }

    setToken(response.token);
    const perfil = datosPublicos(response.usuario);
    setUsuario(perfil);
    localStorage.setItem(TOKEN_KEY, response.token);
    window.dispatchEvent(new Event('apparca_auth_change'));
    localStorage.setItem(USER_KEY, JSON.stringify(perfil));
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        isAuthenticated: !!token && !!usuario?.esAdmin,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
