import React from "react";
import type { Plaza } from "../../../types/plaza.types.js";
import { Pagination } from "../../../components/Pagination/Pagination.js";

interface PlazaListProps {
  plazas: Plaza[];
  selectedPlazaId: number | null;
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onSelectPlaza: (plaza: Plaza) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export const PlazaList: React.FC<PlazaListProps> = ({
  plazas,
  selectedPlazaId,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onSelectPlaza,
  onPageChange,
  onPageSizeChange,
}) => {
  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min((currentPage - 1) * pageSize + plazas.length, totalItems);

  return (
    <section className="list-card">
      <div className="list-header">
        <div>
          <p className="eyebrow">Listado</p>
          <h2 className="card-title">Plazas</h2>
          <p className="card-subtitle">
            Consulta todas las plazas registradas en AppArca y selecciona una para modificarla o eliminarla.
          </p>
        </div>
      </div>

      <div className="list-toolbar">
        <span>
          Mostrando {showingFrom}-{showingTo} de {totalItems} plazas
        </span>
      </div>

      {isLoading ? (
        <div className="empty-state">Cargando plazas...</div>
      ) : totalItems === 0 ? (
        <div className="empty-state">No hay plazas disponibles.</div>
      ) : (
        <div className="list-items">
          {plazas.map((p) => {
            const isSelected = selectedPlazaId === p.id;
            return (
              <article
                key={p.id}
                className={`item-card ${isSelected ? "active" : ""}`}
                onClick={() => onSelectPlaza(p)}
              >
                <div className="item-card-top">
                  <h3 className="item-card-title">{p.titulo}</h3>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <span
                      className={`status-badge ${p.disponible ? "status-badge--success" : "status-badge--danger"}`}
                    >
                      {p.disponible ? "Disponible" : "No disponible"}
                    </span>
                    {p.entradaDificil && (
                      <span className="status-badge status-badge--warning">
                        Entrada difícil
                      </span>
                    )}
                  </div>
                </div>

                <div className="item-fields-grid">
                  <div className="item-field">
                    <span className="item-field-label">ID / Propietario</span>
                    <span className="item-field-value">
                      #{p.id} · {p.propietario?.nombre || `Usuario #${p.propietarioId}`}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Precio</span>
                    <span className="item-field-value">
                      {p.modalidadAlquiler === 'MENSUAL' ? Number(p.precioMensual).toFixed(2) + ' €/mes' : p.precioHora?.toFixed(2) + ' €/h'}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Dimensiones (L x A)</span>
                    <span className="item-field-value">
                      {p.largo}m × {p.ancho}m
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Cámaras</span>
                    <span className="item-field-value">
                      {p.tieneCamaras ? "Sí" : "No"}
                    </span>
                  </div>

                  <div className="item-field" style={{ gridColumn: "1 / -1" }}>
                    <span className="item-field-label">Dirección</span>
                    <span className="item-field-value">{p.direccion}</span>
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
