import { useTranslation } from 'react-i18next';
import { tr } from '../presentacion/idioma';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/auth.service.js';
import type { UsuarioAuth } from '../types/auth.types.js';

interface AuthContextType {
  usuario: UsuarioAuth | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (correo: string, contrasena: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'apparca_admin_token';
const USER_KEY = 'apparca_admin_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useTranslation();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [usuario, setUsuario] = useState<UsuarioAuth | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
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
    const verifySession = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const perfil = await authService.obtenerPerfil();
        if (!perfil.esAdmin) {
          logout();
        } else {
          setUsuario(perfil);
          localStorage.setItem(USER_KEY, JSON.stringify(perfil));
        }
      } catch {
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();

    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [token]);

  const login = async (correo: string, contrasena: string) => {
    const response = await authService.login({ correo, contrasena });

    if (!response.usuario.esAdmin) {
      throw new Error(tr('AuthContext.acceso_no_autorizado_esta_cuenta_no_dispone'));
    }

    setToken(response.token);
    setUsuario(response.usuario);
    localStorage.setItem(TOKEN_KEY, response.token);
    window.dispatchEvent(new Event('apparca_auth_change'));
    localStorage.setItem(USER_KEY, JSON.stringify(response.usuario));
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

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
}
