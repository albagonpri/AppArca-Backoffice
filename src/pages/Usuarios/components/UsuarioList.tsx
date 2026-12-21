import { useTranslation } from 'react-i18next';
import { Lectura } from '../../../presentacion/Lectura';
import { tr, locale } from '../../../presentacion/idioma';
import React from "react";
import type { Usuario } from "../../../types/usuario.types.js";
import { Pagination } from "../../../components/Pagination/Pagination.js";

interface UsuarioListProps {
  usuarios: Usuario[];
  selectedUsuarioId: number | null;
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onSelectUsuario: (usuario: Usuario) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export const UsuarioList: React.FC<UsuarioListProps> = ({
  usuarios,
  selectedUsuarioId,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onSelectUsuario,
  onPageChange,
  onPageSizeChange,
}) => {
  useTranslation();
  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min((currentPage - 1) * pageSize + usuarios.length, totalItems);

  return (
    <section className="list-card">
      <div className="list-header">
        <div>
          <p className="eyebrow">{tr('PlazaList.listado')}</p>
          <h2 className="card-title">{tr('Topbar.usuarios')}</h2>
          <p className="card-subtitle">
            <Lectura>{tr('UsuarioList.consulta_los_usuarios_de_la_plataforma_y') + ' '}</Lectura></p>
        </div>
      </div>

      <div className="list-toolbar">
        <span>
          {tr('PlazaList.mostrando') + ' '}{showingFrom}-{showingTo} {tr('Pagination.de') + ' '}{totalItems} {tr('UsuarioList.usuarios') + ' '}</span>
      </div>

      {isLoading ? (
        <div className="empty-state">{tr('UsuarioList.cargando_usuarios')}</div>
      ) : totalItems === 0 ? (
        <div className="empty-state">{tr('UsuarioList.no_hay_usuarios_disponibles')}</div>
      ) : (
        <div className="list-items">
          {usuarios.map((u) => {
            const isSelected = selectedUsuarioId === u.id;
            return (
              <article
                key={u.id}
                className={`item-card ${isSelected ? "active" : ""}`}
                onClick={() => onSelectUsuario(u)}
              >
                <div className="item-card-top">
                  <h3 className="item-card-title">{u.nombre || tr('UsuarioList.sin_nombre')}</h3>
                  <span
                    className={`status-badge ${u.esAdmin ? "status-badge--success" : "status-badge--info"}`}
                  >
                    {u.esAdmin ? "Admin" : tr('DetalleReserva.usuario')}
                  </span>
                </div>

                <div className="item-fields-grid">
                  <div className="item-field">
                    <span className="item-field-label">ID</span>
                    <span className="item-field-value">#{u.id}</span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('DetalleUsuario.correo')}</span>
                    <span className="item-field-value">{u.correo}</span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('UsuarioList.fecha_de_alta')}</span>
                    <span className="item-field-value">
                      {new Date(u.fechaCreacion).toLocaleDateString(locale())}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        disabled={isLoading}
      />
    </section>
  );
};
