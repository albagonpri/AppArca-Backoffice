import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import './Topbar.css';

export const Topbar: React.FC = () => {
  const { usuario, logout } = useAuth();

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
          <NavLink to="/resenas" className={({ isActive }) => `topbar__link ${isActive ? 'active' : ''}`}>
            Reseñas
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
