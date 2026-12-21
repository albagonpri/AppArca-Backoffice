import { useTranslation } from 'react-i18next';
import { tr, locale } from '../../../presentacion/idioma';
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
  useTranslation();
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
      tr('UsuarioForm.estas_seguro_de_que_deseas_eliminar_al', { v0: usuario.nombre, v1: usuario.correo })
    );
    if (confirmed) {
      onDelete(usuario.id);
    }
  };

  return (
    <section className="form-card">
      <div className="card-header">
        <p className="eyebrow">{tr('PlazaForm.formulario')}</p>
        <h2 className="card-title">
          {usuario ? tr('UsuarioForm.detalle_y_edicion_de_usuario') : tr('DetalleReserva.usuario')}
        </h2>
        <p className="card-subtitle">
          {usuario
            ? tr('UsuarioForm.id_modifica_sus_datos_basicos_o_elimina', { v0: usuario.id })
            : tr('UsuarioForm.selecciona_un_usuario_del_listado_para_ver')}
        </p>
      </div>

      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {!usuario ? (
        <div className="empty-state">
          {tr('UsuarioForm.no_hay_ningun_usuario_seleccionado_haz_clic') + ' '}</div>
      ) : (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="user-id">
              {tr('UsuarioForm.id_de_usuario') + ' '}</label>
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
              {tr('UsuarioForm.rol_en_el_sistema') + ' '}</label>
            <input
              id="user-rol"
              type="text"
              className="form-input"
              value={usuario.esAdmin ? tr('UsuarioForm.administrador_admin') : tr('UsuarioForm.usuario_estandar')}
              disabled
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="user-name">
              {tr('MiPerfil.nombre') + ' '}</label>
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
              {tr('IniciarSesion.correo_electronico') + ' '}</label>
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
              {tr('ListaUsuarios.fecha_de_registro') + ' '}</label>
            <input
              id="user-date"
              type="text"
              className="form-input"
              value={new Date(usuario.fechaCreacion).toLocaleString(locale())}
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
              {isSaving ? tr('perfil.guardando') : tr('MiPerfil.guardar_cambios')}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? tr('perfil.eliminando') : tr('UsuarioForm.eliminar_usuario')}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
