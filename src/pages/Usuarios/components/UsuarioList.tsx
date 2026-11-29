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
  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min((currentPage - 1) * pageSize + usuarios.length, totalItems);

  return (
    <section className="list-card">
      <div className="list-header">
        <div>
          <p className="eyebrow">Listado</p>
          <h2 className="card-title">Usuarios</h2>
          <p className="card-subtitle">
            Consulta los usuarios de la plataforma y selecciona uno para visualizar sus datos.
          </p>
        </div>
      </div>

      <div className="list-toolbar">
        <span>
          Mostrando {showingFrom}-{showingTo} de {totalItems} usuarios
        </span>
      </div>

      {isLoading ? (
        <div className="empty-state">Cargando usuarios...</div>
      ) : totalItems === 0 ? (
        <div className="empty-state">No hay usuarios disponibles.</div>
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
                  <h3 className="item-card-title">{u.nombre || "Sin nombre"}</h3>
                  <span
                    className={`status-badge ${u.esAdmin ? "status-badge--success" : "status-badge--info"}`}
                  >
                    {u.esAdmin ? "Admin" : "Usuario"}
                  </span>
                </div>

                <div className="item-fields-grid">
                  <div className="item-field">
                    <span className="item-field-label">ID</span>
                    <span className="item-field-value">#{u.id}</span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Correo</span>
                    <span className="item-field-value">{u.correo}</span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Fecha de alta</span>
                    <span className="item-field-value">
                      {new Date(u.fechaCreacion).toLocaleDateString("es-ES")}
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
