import { useTranslation } from 'react-i18next';
import { tr } from '../../presentacion/idioma';
import { BloqueoUsuario } from "./components/BloqueoUsuario.js";
import { useListado } from '../../useConsulta.js';
import React, { useState } from "react";
import { usuariosService } from "../../services/usuarios.service.js";
import type { Usuario, ActualizarUsuarioRequest } from "../../types/usuario.types.js";
import { UsuarioForm } from "./components/UsuarioForm.js";
import { UsuarioList } from "./components/UsuarioList.js";

export const UsuariosPage: React.FC = () => {
  useTranslation();
  const {
    filas: usuarios, seleccionada: selectedUsuario, seleccionar: setSelectedUsuario,
    isLoading, fallo, currentPage, pageSize, totalItems, totalPages,
    handlePageChange, handlePageSizeChange, recargar,
  } = useListado(usuariosService.getUsuarios);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const handleSelectUsuario = (usuario: Usuario) => {
    setSelectedUsuario(usuario);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleCancel = () => {
    setSelectedUsuario(null);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSave = async (id: number, data: ActualizarUsuarioRequest) => {
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const updated = await usuariosService.actualizarUsuario(id, data);
      setSuccessMessage(tr('UsuariosPage.usuario_actualizado_correctamente'));
      recargar(currentPage, updated.id);
    } catch (err: any) {
      setErrorMessage(err.message || tr('UsuariosPage.error_al_actualizar_el_usuario'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setIsDeleting(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await usuariosService.eliminarUsuario(id);
      setSuccessMessage(tr('UsuariosPage.usuario_eliminado_correctamente'));
      setSelectedUsuario(null);
      const targetPage = usuarios.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
      recargar(targetPage);
    } catch (err: any) {
      setErrorMessage(err.message || tr('UsuariosPage.error_al_eliminar_el_usuario'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-layout">
        <aside className="page-form-col">
          <UsuarioForm key={"formulario-" + (selectedUsuario?.id ?? "sin-seleccion")}
            usuario={selectedUsuario}
            isSaving={isSaving}
            isDeleting={isDeleting}
            errorMessage={errorMessage || (fallo && (fallo.message || tr('UsuariosPage.error_al_cargar_la_lista_de_usuarios'))) || ''}
            successMessage={successMessage}
            onSave={handleSave}
            onDelete={handleDelete}
            onCancel={handleCancel}
          />
          {selectedUsuario && <BloqueoUsuario key={selectedUsuario.id} id={selectedUsuario.id} />}
        </aside>

        <section className="page-list-col">
          <UsuarioList
            usuarios={usuarios}
            selectedUsuarioId={selectedUsuario?.id || null}
            isLoading={isLoading}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onSelectUsuario={handleSelectUsuario}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </section>
      </div>
    </div>
  );
};
