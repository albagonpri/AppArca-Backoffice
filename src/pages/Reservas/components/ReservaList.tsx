import { useTranslation } from 'react-i18next';
import { Lectura } from '../../../presentacion/Lectura';
import { estadoVisible, tr, locale } from '../../../presentacion/idioma';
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
  useTranslation();
  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min((currentPage - 1) * pageSize + reservas.length, totalItems);

  return (
    <section className="list-card">
      <div className="list-header">
        <div>
          <p className="eyebrow">{tr('PlazaList.listado')}</p>
          <h2 className="card-title">{tr('Topbar.reservas')}</h2>
          <p className="card-subtitle">
            <Lectura>{tr('ReservaList.consulta_todas_las_reservas_efectuadas_en_la') + ' '}</Lectura></p>
        </div>
      </div>

      <div className="list-toolbar">
        <span>
          {tr('PlazaList.mostrando') + ' '}{showingFrom}-{showingTo} {tr('Pagination.de') + ' '}{totalItems} {tr('ReservaList.reservas') + ' '}</span>
      </div>

      {isLoading ? (
        <div className="empty-state">{tr('MisReservas.cargando_reservas')}</div>
      ) : totalItems === 0 ? (
        <div className="empty-state">{tr('ReservaList.no_hay_reservas_disponibles')}</div>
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
                    {tr('Denunciar.reserva')}{r.id} · {r.plaza?.titulo || tr('MisReservas.plaza', { v0: r.plazaId })}
                  </h3>
                  <span className={`status-badge ${getBadgeClass(r.estado)}`}>
                    {estadoVisible(r.estado)}
                  </span>
                </div>

                <div className="item-fields-grid">
                  <div className="item-field">
                    <span className="item-field-label">{tr('DetalleReserva.usuario')}</span>
                    <span className="item-field-value">
                      {r.usuario?.nombre || tr('DetallePlaza.id', { v0: r.usuarioId })}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('DetalleUsuario.correo')}</span>
                    <span className="item-field-value">
                      {r.usuario?.correo || "N/A"}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('Navbar.inicio')}</span>
                    <span className="item-field-value">
                      {new Date(r.fechaInicio).toLocaleString(locale())}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('DetalleUsuario.fin')}</span>
                    <span className="item-field-value">
                      {new Date(r.fechaFin).toLocaleString(locale())}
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
