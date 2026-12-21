import { useTranslation } from 'react-i18next';
import { tr, locale } from '../../../presentacion/idioma';
import React, { useEffect, useState } from 'react';
import type { Reserva, EstadoReserva } from '../../../types/reserva.types.js';

interface ReservaFormProps {
  reserva: Reserva | null;
  isSaving: boolean;
  isDeleting: boolean;
  errorMessage: string;
  successMessage: string;
  onSaveEstado: (id: number, estado: EstadoReserva) => void;
  onDelete: (id: number) => void;
  onCancel: () => void;
}

const ESTADOS: { value: EstadoReserva; label: string }[] = [
  { value: 'PENDIENTE', get label() { return tr('MisIngresos.pendiente'); } },
  { value: 'CONFIRMADA', get label() { return tr('reserva.confirmada'); } },
  { value: 'COMPLETADA', get label() { return tr('reserva.completada'); } },
  { value: 'CANCELADA', get label() { return tr('reserva.cancelada'); } },
];

export const ReservaForm: React.FC<ReservaFormProps> = ({
  reserva,
  isSaving,
  isDeleting,
  errorMessage,
  successMessage,
  onSaveEstado,
  onDelete,
  onCancel,
}) => {
  useTranslation();
  const [estado, setEstado] = useState<EstadoReserva>('PENDIENTE');

  useEffect(() => {
    if (reserva) {
      setEstado(reserva.estado);
    } else {
      setEstado('PENDIENTE');
    }
  }, [reserva]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reserva) return;
    onSaveEstado(reserva.id, estado);
  };

  const handleDelete = () => {
    if (!reserva) return;
    const confirmed = window.confirm(
      tr('ReservaForm.estas_seguro_de_que_deseas_eliminar_permanentemente', { v0: reserva.id })
    );
    if (confirmed) {
      onDelete(reserva.id);
    }
  };

  return (
    <section className="form-card">
      <div className="card-header">
        <p className="eyebrow">{tr('PlazaForm.formulario')}</p>
        <h2 className="card-title">
          {reserva ? tr('ReservaForm.detalle_y_estado_de_reserva') : tr('ReservaForm.reserva')}
        </h2>
        <p className="card-subtitle">
          {reserva
            ? tr('ReservaForm.reserva_modifica_su_estado_o_elimina_el', { v0: reserva.id })
            : tr('ReservaForm.selecciona_una_reserva_del_listado_para_ver')}
        </p>
      </div>

      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {!reserva ? (
        <div className="empty-state">
          {tr('ReservaForm.no_hay_ninguna_reserva_seleccionada_haz_clic') + ' '}</div>
      ) : (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="reserva-id">
              {tr('DetalleReserva.id_de_reserva') + ' '}</label>
            <input
              id="reserva-id"
              type="text"
              className="form-input"
              value={`#${reserva.id}`}
              disabled
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reserva-estado">
              {tr('ReservaForm.estado_de_la_reserva') + ' '}</label>
            <select
              id="reserva-estado"
              className="form-select"
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoReserva)}
            >
              {ESTADOS.map((est) => (
                <option key={est.value} value={est.value}>
                  {est.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="reserva-usuario">
              {tr('ReservaForm.usuario_que_realiza_la_reserva') + ' '}</label>
            <input
              id="reserva-usuario"
              type="text"
              className="form-input"
              value={`${reserva.usuario?.nombre || 'Usuario'} (${reserva.usuario?.correo || `#${reserva.usuarioId}`})`}
              disabled
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="reserva-plaza">
              {tr('ReservaForm.plaza_reservada') + ' '}</label>
            <input
              id="reserva-plaza"
              type="text"
              className="form-input"
              value={`${reserva.plaza?.titulo || 'Plaza'} — ${reserva.plaza?.direccion || `#${reserva.plazaId}`}`}
              disabled
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reserva-inicio">
              {tr('DetalleReserva.fecha_y_hora_de_inicio') + ' '}</label>
            <input
              id="reserva-inicio"
              type="text"
              className="form-input"
              value={new Date(reserva.fechaInicio).toLocaleString(locale())}
              disabled
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reserva-fin">
              {tr('DetalleReserva.fecha_y_hora_de_fin') + ' '}</label>
            <input
              id="reserva-fin"
              type="text"
              className="form-input"
              value={new Date(reserva.fechaFin).toLocaleString(locale())}
              disabled
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="reserva-creacion">
              {tr('ReservaForm.fecha_de_creacion_de_la_reserva') + ' '}</label>
            <input
              id="reserva-creacion"
              type="text"
              className="form-input"
              value={new Date(reserva.fechaCreacion).toLocaleString(locale())}
              disabled
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={isSaving || isDeleting}
            >
              {tr('MiPerfil.cancelar') + ' '}</button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving || isDeleting}
            >
              {isSaving ? tr('perfil.guardando') : tr('ReservaForm.guardar_estado')}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? tr('perfil.eliminando') : tr('ReservaForm.eliminar_reserva')}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
