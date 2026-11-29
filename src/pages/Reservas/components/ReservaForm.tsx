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
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'CONFIRMADA', label: 'Confirmada' },
  { value: 'COMPLETADA', label: 'Completada' },
  { value: 'CANCELADA', label: 'Cancelada' },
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
      `¿Estás seguro de que deseas eliminar permanentemente la reserva #${reserva.id}?`
    );
    if (confirmed) {
      onDelete(reserva.id);
    }
  };

  return (
    <section className="form-card">
      <div className="card-header">
        <p className="eyebrow">Formulario</p>
        <h2 className="card-title">
          {reserva ? 'Detalle y Estado de Reserva' : 'Reserva'}
        </h2>
        <p className="card-subtitle">
          {reserva
            ? `Reserva #${reserva.id} — Modifica su estado o elimina el registro.`
            : 'Selecciona una reserva del listado para ver su detalle.'}
        </p>
      </div>

      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {!reserva ? (
        <div className="empty-state">
          No hay ninguna reserva seleccionada. Haz clic en cualquiera de las reservas de la derecha para consultar sus datos o cambiar su estado.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="reserva-id">
              ID de Reserva
            </label>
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
              Estado de la reserva
            </label>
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
              Usuario que realiza la reserva
            </label>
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
              Plaza reservada
            </label>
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
              Fecha y hora de inicio
            </label>
            <input
              id="reserva-inicio"
              type="text"
              className="form-input"
              value={new Date(reserva.fechaInicio).toLocaleString('es-ES')}
              disabled
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reserva-fin">
              Fecha y hora de fin
            </label>
            <input
              id="reserva-fin"
              type="text"
              className="form-input"
              value={new Date(reserva.fechaFin).toLocaleString('es-ES')}
              disabled
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="reserva-creacion">
              Fecha de creación de la reserva
            </label>
            <input
              id="reserva-creacion"
              type="text"
              className="form-input"
              value={new Date(reserva.fechaCreacion).toLocaleString('es-ES')}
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
              Cancelar
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving || isDeleting}
            >
              {isSaving ? 'Guardando...' : 'Guardar estado'}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? 'Eliminando...' : 'Eliminar reserva'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
