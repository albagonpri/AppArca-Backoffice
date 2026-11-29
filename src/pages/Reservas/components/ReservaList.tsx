import React from "react";
import type { Reserva, EstadoReserva } from "../../../types/reserva.types.js";
import { Pagination } from "../../../components/Pagination/Pagination.js";

interface ReservaListProps {
  reservas: Reserva[];
  selectedReservaId: number | null;
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onSelectReserva: (reserva: Reserva) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const getBadgeClass = (estado: EstadoReserva) => {
  switch (estado) {
    case "CONFIRMADA":
      return "status-badge--success";
    case "PENDIENTE":
      return "status-badge--warning";
    case "CANCELADA":
      return "status-badge--danger";
    case "COMPLETADA":
      return "status-badge--info";
    default:
      return "";
  }
};

export const ReservaList: React.FC<ReservaListProps> = ({
  reservas,
  selectedReservaId,
  isLoading,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onSelectReserva,
  onPageChange,
  onPageSizeChange,
}) => {
  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min((currentPage - 1) * pageSize + reservas.length, totalItems);

  return (
    <section className="list-card">
      <div className="list-header">
        <div>
          <p className="eyebrow">Listado</p>
          <h2 className="card-title">Reservas</h2>
          <p className="card-subtitle">
            Consulta todas las reservas efectuadas en la plataforma y selecciona una para gestionar su estado o eliminarla.
          </p>
        </div>
      </div>

      <div className="list-toolbar">
        <span>
          Mostrando {showingFrom}-{showingTo} de {totalItems} reservas
        </span>
      </div>

      {isLoading ? (
        <div className="empty-state">Cargando reservas...</div>
      ) : totalItems === 0 ? (
        <div className="empty-state">No hay reservas disponibles.</div>
      ) : (
        <div className="list-items">
          {reservas.map((r) => {
            const isSelected = selectedReservaId === r.id;
            return (
              <article
                key={r.id}
                className={`item-card ${isSelected ? "active" : ""}`}
                onClick={() => onSelectReserva(r)}
              >
                <div className="item-card-top">
                  <h3 className="item-card-title">
                    Reserva #{r.id} · {r.plaza?.titulo || `Plaza #${r.plazaId}`}
                  </h3>
                  <span className={`status-badge ${getBadgeClass(r.estado)}`}>
                    {r.estado}
                  </span>
                </div>

                <div className="item-fields-grid">
                  <div className="item-field">
                    <span className="item-field-label">Usuario</span>
                    <span className="item-field-value">
                      {r.usuario?.nombre || `ID #${r.usuarioId}`}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Correo</span>
                    <span className="item-field-value">
                      {r.usuario?.correo || "N/A"}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Inicio</span>
                    <span className="item-field-value">
                      {new Date(r.fechaInicio).toLocaleString("es-ES")}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">Fin</span>
                    <span className="item-field-value">
                      {new Date(r.fechaFin).toLocaleString("es-ES")}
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
