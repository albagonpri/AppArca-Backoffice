import { useTranslation } from 'react-i18next';
import { tr } from '../../presentacion/idioma';
import { useListado } from '../../useConsulta.js';
import React, { useState } from "react";
import { plazasService } from "../../services/plazas.service.js";
import type { Plaza, ActualizarPlazaRequest } from "../../types/plaza.types.js";
import { PlazaForm } from "./components/PlazaForm.js";
import { PlazaList } from "./components/PlazaList.js";

export const PlazasPage: React.FC = () => {
  useTranslation();
  const {
    filas: plazas, seleccionada: selectedPlaza, seleccionar: setSelectedPlaza,
    isLoading, fallo, currentPage, pageSize, totalItems, totalPages,
    handlePageChange, handlePageSizeChange, recargar,
  } = useListado(plazasService.getPlazas);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const handleSelectPlaza = (plaza: Plaza) => {
    setSelectedPlaza(plaza);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleCancel = () => {
    setSelectedPlaza(null);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSave = async (id: number, data: ActualizarPlazaRequest) => {
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const updated = await plazasService.actualizarPlaza(id, data);
      setSuccessMessage(tr('PlazasPage.plaza_actualizada_correctamente'));
      recargar(currentPage, updated.id);
    } catch (err: any) {
      setErrorMessage(err.message || tr('PlazasPage.error_al_actualizar_la_plaza'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setIsDeleting(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await plazasService.eliminarPlaza(id);
      setSuccessMessage(tr('PlazasPage.plaza_eliminada_correctamente'));
      setSelectedPlaza(null);
      const targetPage = plazas.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
      recargar(targetPage);
    } catch (err: any) {
      setErrorMessage(err.message || tr('PlazasPage.error_al_eliminar_la_plaza'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-layout">
        <aside className="page-form-col">
          <PlazaForm key={"formulario-" + (selectedPlaza?.id ?? "sin-seleccion")}
            plaza={selectedPlaza}
            isSaving={isSaving}
            isDeleting={isDeleting}
            errorMessage={errorMessage || (fallo && (fallo.message || tr('PlazasPage.error_al_cargar_la_lista_de_plazas'))) || ''}
            successMessage={successMessage}
            onSave={handleSave}
            onDelete={handleDelete}
            onCancel={handleCancel}
          />
        </aside>

        <section className="page-list-col">
          <PlazaList
            plazas={plazas}
            selectedPlazaId={selectedPlaza?.id || null}
            isLoading={isLoading}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onSelectPlaza={handleSelectPlaza}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </section>
      </div>
    </div>
  );
};
