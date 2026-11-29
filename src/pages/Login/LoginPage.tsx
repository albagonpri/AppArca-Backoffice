import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import './LoginPage.css';

export const LoginPage: React.FC = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/usuarios" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!correo.trim() || !contrasena.trim()) {
      setErrorMessage('Por favor, introduce correo electrónico y contraseña.');
      return;
    }

    setIsLoading(true);
    try {
      await login(correo.trim(), contrasena);
      navigate('/usuarios');
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al iniciar sesión en el backoffice.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">AA</div>
          <h1 className="login-title">AppArca Backoffice</h1>
          <p className="login-subtitle">Acceso exclusivo para administradores de la plataforma</p>
        </div>

        {errorMessage && (
          <div className="alert alert-error" role="alert">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-field">
            <label className="form-label" htmlFor="correo">
              Correo electrónico
            </label>
            <input
              id="correo"
              type="email"
              className="form-input"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="admin@apparca.com"
              required
              autoFocus
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="contrasena">
              Contraseña
            </label>
            <input
              id="contrasena"
              type="password"
              className="form-input"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Iniciando sesión...' : 'Entrar al Backoffice'}
          </button>
        </form>
      </div>
    </div>
  );
};
