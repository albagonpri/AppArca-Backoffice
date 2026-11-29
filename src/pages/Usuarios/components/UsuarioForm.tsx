import React, { useEffect, useState } from 'react';
import type { Usuario } from '../../../types/usuario.types.js';

interface UsuarioFormProps {
  usuario: Usuario | null;
  isSaving: boolean;
  isDeleting: boolean;
  errorMessage: string;
  successMessage: string;
  onSave: (id: number, data: { nombre: string; correo: string }) => void;
  onDelete: (id: number) => void;
  onCancel: () => void;
}

export const UsuarioForm: React.FC<UsuarioFormProps> = ({
  usuario,
  isSaving,
  isDeleting,
  errorMessage,
  successMessage,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');

  useEffect(() => {
    if (usuario) {
      setNombre(usuario.nombre || '');
      setCorreo(usuario.correo || '');
    } else {
      setNombre('');
      setCorreo('');
    }
  }, [usuario]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    onSave(usuario.id, { nombre: nombre.trim(), correo: correo.trim() });
  };

  const handleDelete = () => {
    if (!usuario) return;
    const confirmed = window.confirm(
      `¿Estás seguro de que deseas eliminar al usuario "${usuario.nombre}" (${usuario.correo})? Esta acción no se puede deshacer.`
    );
    if (confirmed) {
      onDelete(usuario.id);
    }
  };

  return (
    <section className="form-card">
      <div className="card-header">
        <p className="eyebrow">Formulario</p>
        <h2 className="card-title">
          {usuario ? 'Detalle y Edición de Usuario' : 'Usuario'}
        </h2>
        <p className="card-subtitle">
          {usuario
            ? `ID #${usuario.id} — Modifica sus datos básicos o elimina el usuario.`
            : 'Selecciona un usuario del listado para ver su detalle.'}
        </p>
      </div>

      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {!usuario ? (
        <div className="empty-state">
          No hay ningún usuario seleccionado. Haz clic en cualquiera de los usuarios del listado para visualizar sus datos.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="user-id">
              ID de usuario
            </label>
            <input
              id="user-id"
              type="text"
              className="form-input"
              value={usuario.id}
              disabled
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="user-rol">
              Rol en el sistema
            </label>
            <input
              id="user-rol"
              type="text"
              className="form-input"
              value={usuario.esAdmin ? 'Administrador (Admin)' : 'Usuario estándar'}
              disabled
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="user-name">
              Nombre
            </label>
            <input
              id="user-name"
              type="text"
              className="form-input"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="user-email">
              Correo electrónico
            </label>
            <input
              id="user-email"
              type="email"
              className="form-input"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="user-date">
              Fecha de registro
            </label>
            <input
              id="user-date"
              type="text"
              className="form-input"
              value={new Date(usuario.fechaCreacion).toLocaleString('es-ES')}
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
              {isSaving ? 'Guardando...' : 'Guardar cambios'}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? 'Eliminando...' : 'Eliminar usuario'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
