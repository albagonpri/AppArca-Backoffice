import { useTranslation } from 'react-i18next';
import { tr } from '../../presentacion/idioma';
import { apiClient } from '../../services/api.client.js';
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import './Topbar.css';

export const Topbar: React.FC = () => {
  useTranslation();
  const { usuario, logout } = useAuth();

  const [pendientes, setPendientes] = React.useState<number>();
  React.useEffect(() => {
    let solicitud = new AbortController();
    function actualizar() {
      solicitud.abort();
      solicitud = new AbortController();
      const { signal } = solicitud;
      apiClient<{ total: number }>('/admin/incidencias/pendientes', { signal })
        .then(r => { if (!signal.aborted) setPendientes(r.total); })
        .catch(() => { if (!signal.aborted) setPendientes(undefined); });
    }
    actualizar();
    const intervalo = window.setInterval(actualizar, 60000);
    window.addEventListener('focus', actualizar);
    window.addEventListener('incidencias:actualizar', actualizar);
    return () => {
      solicitud.abort();
      clearInterval(intervalo);
      window.removeEventListener('focus', actualizar);
      window.removeEventListener('incidencias:actualizar', actualizar);
    };
  }, []);
  return (
    <header className="topbar">
      <div className="topbar__container">
        <div className="topbar__brand">
          <div className="topbar__logo">AA</div>
          <div className="topbar__brand-text">
            <h1>{tr('Topbar.apparca_backoffice')}</h1>
            <span>{tr('Topbar.administracion_de_la_plataforma')}</span>
          </div>
        </div>

        <nav className="topbar__nav" aria-label={tr('Topbar.navegacion_principal')}>
          <NavLink
            to="/usuarios"
            className={({ isActive }) =>
              `topbar__link ${isActive ? 'active' : ''}`
            }
          >
            {tr('Topbar.usuarios') + ' '}</NavLink>
          <NavLink
            to="/plazas"
            className={({ isActive }) =>
              `topbar__link ${isActive ? 'active' : ''}`
            }
          >
            {tr('Topbar.plazas') + ' '}</NavLink>
          <NavLink
            to="/reservas"
            className={({ isActive }) =>
              `topbar__link ${isActive ? 'active' : ''}`
            }
          >
            {tr('Topbar.reservas') + ' '}</NavLink>
          <NavLink to="/zbe" className={({isActive})=>'topbar__link'+(isActive?' active':'')}>{tr('zbe.menu')}</NavLink>
          <NavLink to="/pagos" className={({isActive})=>'topbar__link'+(isActive?' active':'')}>{tr('Topbar.pagos')}</NavLink>
          <NavLink to="/resenas" className={({ isActive }) => `topbar__link ${isActive ? 'active' : ''}`}>
            {tr('Topbar.resenas') + ' '}</NavLink>
          <NavLink to="/incidencias" className={({ isActive }) => `topbar__link ${isActive ? 'active' : ''}`}>
            {tr('Topbar.incidencias') + ' '}{pendientes !== undefined && <span aria-label={tr('Topbar.pendientes') + ' ' + pendientes}>({pendientes})</span>}
          </NavLink>
        </nav>

        <div className="topbar__user">
          <NavLink to="/mi-perfil" className="topbar__user-info" title={tr("perfil.cuenta")}>
            <span className="topbar__user-name">{usuario?.nombre || tr('Topbar.administrador')}</span>
            <span className="topbar__user-badge">Admin</span>
          </NavLink>
          <button
            type="button"
            className="topbar__logout-btn"
            onClick={logout}
            title={tr('MiPerfil.cerrar_sesion')}
          >
            {tr('MiPerfil.cerrar_sesion') + ' '}</button>
        </div>
      </div>
    </header>
  );
};
