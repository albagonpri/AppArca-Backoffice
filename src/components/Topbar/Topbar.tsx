import { apiClient } from '../../services/api.client.js';
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import './Topbar.css';

export const Topbar: React.FC = () => {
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
            <h1>AppArca Backoffice</h1>
            <span>Administración de la plataforma</span>
          </div>
        </div>

        <nav className="topbar__nav" aria-label="Navegación principal">
          <NavLink
            to="/usuarios"
            className={({ isActive }) =>
              `topbar__link ${isActive ? 'active' : ''}`
            }
          >
            Usuarios
          </NavLink>
          <NavLink
            to="/plazas"
            className={({ isActive }) =>
              `topbar__link ${isActive ? 'active' : ''}`
            }
          >
            Plazas
          </NavLink>
          <NavLink
            to="/reservas"
            className={({ isActive }) =>
              `topbar__link ${isActive ? 'active' : ''}`
            }
          >
            Reservas
          </NavLink>
          <NavLink to="/pagos" className={({isActive})=>'topbar__link'+(isActive?' active':'')}>Pagos</NavLink>
          <NavLink to="/resenas" className={({ isActive }) => `topbar__link ${isActive ? 'active' : ''}`}>
            Reseñas
          </NavLink>
          <NavLink to="/incidencias" className={({ isActive }) => `topbar__link ${isActive ? 'active' : ''}`}>
            Incidencias {pendientes !== undefined && <span aria-label={pendientes + ' pendientes'}>({pendientes})</span>}
          </NavLink>
        </nav>

        <div className="topbar__user">
          <div className="topbar__user-info">
            <span className="topbar__user-name">{usuario?.nombre || 'Administrador'}</span>
            <span className="topbar__user-badge">Admin</span>
          </div>
          <button
            type="button"
            className="topbar__logout-btn"
            onClick={logout}
            title="Cerrar sesión"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
};
