import { useTranslation } from 'react-i18next';
import { Lectura } from '../../../presentacion/Lectura';
import { tr, locale } from '../../../presentacion/idioma';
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
  useTranslation();
  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min((currentPage - 1) * pageSize + plazas.length, totalItems);

  return (
    <section className="list-card">
      <div className="list-header">
        <div>
          <p className="eyebrow">{tr('PlazaList.listado')}</p>
          <h2 className="card-title">{tr('Topbar.plazas')}</h2>
          <p className="card-subtitle">
            <Lectura>{tr('PlazaList.consulta_todas_las_plazas_registradas_en_apparca') + ' '}</Lectura></p>
        </div>
      </div>

      <div className="list-toolbar">
        <span>
          {tr('PlazaList.mostrando') + ' '}{showingFrom}-{showingTo} {tr('Pagination.de') + ' '}{totalItems} {tr('PlazaList.plazas') + ' '}</span>
      </div>

      {isLoading ? (
        <div className="empty-state">{tr('PlazaList.cargando_plazas')}</div>
      ) : totalItems === 0 ? (
        <div className="empty-state">{tr('PlazaList.no_hay_plazas_disponibles')}</div>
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
                      {p.disponible ? tr('CalendarioHorario.disponible') : tr('ListaPlazas.no_disponible')}
                    </span>
                    {p.entradaDificil && (
                      <span className="status-badge status-badge--warning">
                        {tr('BarraBusquedaPlazas.entrada_dificil') + ' '}</span>
                    )}
                  </div>
                </div>

                <div className="item-fields-grid">
                  <div className="item-field">
                    <span className="item-field-label">{tr('PlazaList.id_propietario')}</span>
                    <span className="item-field-value">
                      #{p.id} · {p.propietario?.nombre || tr('MisReservas.usuario', { v0: p.propietarioId })}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('PlazaList.precio')}</span>
                    <span className="item-field-value">
                      {p.modalidadAlquiler === 'MENSUAL' ? Number(p.precioMensual).toLocaleString(locale(), {minimumFractionDigits:2,maximumFractionDigits:2}) + ' ' + tr('perfil.mes') : p.precioHora?.toLocaleString(locale(), {minimumFractionDigits:2,maximumFractionDigits:2}) + ' €/h'}
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('PlazaList.dimensiones_l_x_a')}</span>
                    <span className="item-field-value">
                      {p.largo}{tr('BuscadorCatalogoVehiculo.m') + ' '}{p.ancho}m
                    </span>
                  </div>

                  <div className="item-field">
                    <span className="item-field-label">{tr('PlazaList.camaras')}</span>
                    <span className="item-field-value">
                      {p.tieneCamaras ? tr('Inicio.si') : tr('Inicio.no')}
                    </span>
                  </div>

                  <div className="item-field" style={{ gridColumn: "1 / -1" }}>
                    <span className="item-field-label">{tr('MisReservas.direccion')}</span>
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
