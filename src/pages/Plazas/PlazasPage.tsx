import { useTranslation } from 'react-i18next';
import { tr } from '../../presentacion/idioma';
import React, { useEffect, useState } from "react";
import { plazasService } from "../../services/plazas.service.js";
import type { Plaza, ActualizarPlazaRequest } from "../../types/plaza.types.js";
import { PlazaForm } from "./components/PlazaForm.js";
import { PlazaList } from "./components/PlazaList.js";

export const PlazasPage: React.FC = () => {
  useTranslation();
  const [plazas, setPlazas] = useState<Plaza[]>([]);
  const [selectedPlaza, setSelectedPlaza] = useState<Plaza | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  const loadPlazas = async (page = currentPage, limit = pageSize, selectIdAfterLoad?: number) => {
    setIsLoading(true);
    try {
      const resp = await plazasService.getPlazas({ page, limit });
      setPlazas(resp.data);
      setTotalItems(resp.meta.total);
      setTotalPages(resp.meta.totalPages);
      setCurrentPage(resp.meta.page);

      if (selectIdAfterLoad) {
        const found = resp.data.find((p) => p.id === selectIdAfterLoad);
        setSelectedPlaza(found || null);
      } else if (selectedPlaza) {
        const updatedSelected = resp.data.find((p) => p.id === selectedPlaza.id);
        setSelectedPlaza(updatedSelected || null);
      }
    } catch (err: any) {
      setErrorMessage(err.message || tr('PlazasPage.error_al_cargar_la_lista_de_plazas'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlazas(currentPage, pageSize);
  }, []);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    loadPlazas(newPage, pageSize);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    loadPlazas(1, newSize);
  };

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
      await loadPlazas(currentPage, pageSize, updated.id);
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
      await loadPlazas(targetPage, pageSize);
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
          <PlazaForm
            plaza={selectedPlaza}
            isSaving={isSaving}
            isDeleting={isDeleting}
            errorMessage={errorMessage}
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
