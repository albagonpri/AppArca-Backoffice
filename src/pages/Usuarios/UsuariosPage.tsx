import { useTranslation } from 'react-i18next';
import { tr } from '../../presentacion/idioma';
import { BloqueoUsuario } from "./components/BloqueoUsuario.js";
import React, { useEffect, useState } from "react";
import { usuariosService } from "../../services/usuarios.service.js";
import type { Usuario, ActualizarUsuarioRequest } from "../../types/usuario.types.js";
import { UsuarioForm } from "./components/UsuarioForm.js";
import { UsuarioList } from "./components/UsuarioList.js";

export const UsuariosPage: React.FC = () => {
  useTranslation();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  const loadUsuarios = async (page = currentPage, limit = pageSize, selectIdAfterLoad?: number) => {
    setIsLoading(true);
    try {
      const resp = await usuariosService.getUsuarios({ page, limit });
      setUsuarios(resp.data);
      setTotalItems(resp.meta.total);
      setTotalPages(resp.meta.totalPages);
      setCurrentPage(resp.meta.page);

      if (selectIdAfterLoad) {
        const found = resp.data.find((u) => u.id === selectIdAfterLoad);
        setSelectedUsuario(found || null);
      } else if (selectedUsuario) {
        const updatedSelected = resp.data.find((u) => u.id === selectedUsuario.id);
        setSelectedUsuario(updatedSelected || null);
      }
    } catch (err: any) {
      setErrorMessage(err.message || tr('UsuariosPage.error_al_cargar_la_lista_de_usuarios'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsuarios(currentPage, pageSize);
  }, []);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    loadUsuarios(newPage, pageSize);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    loadUsuarios(1, newSize);
  };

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
      await loadUsuarios(currentPage, pageSize, updated.id);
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
      await loadUsuarios(targetPage, pageSize);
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
          <UsuarioForm
            usuario={selectedUsuario}
            isSaving={isSaving}
            isDeleting={isDeleting}
            errorMessage={errorMessage}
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
