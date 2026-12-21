import { useTranslation } from 'react-i18next';
import { Lectura } from '../../presentacion/Lectura';
import { tr } from '../../presentacion/idioma';
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import './LoginPage.css';

export const LoginPage: React.FC = () => {
  useTranslation();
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
      setErrorMessage(tr('LoginPage.por_favor_introduce_correo_electronico_y_contrasena'));
      return;
    }

    setIsLoading(true);
    try {
      await login(correo.trim(), contrasena);
      navigate('/usuarios');
    } catch (err: any) {
      setErrorMessage(err.message || tr('LoginPage.error_al_iniciar_sesion_en_el_backoffice'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">AA</div>
          <h1 className="login-title">{tr('Topbar.apparca_backoffice')}</h1>
          <p className="login-subtitle"><Lectura>{tr('LoginPage.acceso_exclusivo_para_administradores_de_la_plataforma')}</Lectura></p>
        </div>

        {errorMessage && (
          <div className="alert alert-error" role="alert">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-field">
            <label className="form-label" htmlFor="correo">
              {tr('IniciarSesion.correo_electronico') + ' '}</label>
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
              {tr('IniciarSesion.contrasena') + ' '}</label>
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
            {isLoading ? tr('IniciarSesion.iniciando_sesion') : tr('LoginPage.entrar_al_backoffice')}
          </button>
        </form>
      </div>
    </div>
  );
};
