import { useTranslation } from 'react-i18next';
import { Lectura } from '../../presentacion/Lectura';
import { tr } from '../../presentacion/idioma';
import { CredencialReserva } from "./components/CredencialReserva.js";
import React, { useEffect, useState } from "react";
import { reservasService } from "../../services/reservas.service.js";
import type { Reserva, EstadoReserva } from "../../types/reserva.types.js";
import { ReservaForm } from "./components/ReservaForm.js";
import { ReservaList } from "./components/ReservaList.js";

export const ReservasPage: React.FC = () => {
  useTranslation();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  const loadReservas = async (page = currentPage, limit = pageSize, selectIdAfterLoad?: number) => {
    setIsLoading(true);
    try {
      const resp = await reservasService.getReservas({ page, limit });
      setReservas(resp.data);
      setTotalItems(resp.meta.total);
      setTotalPages(resp.meta.totalPages);
      setCurrentPage(resp.meta.page);

      if (selectIdAfterLoad) {
        const found = resp.data.find((r) => r.id === selectIdAfterLoad);
        setSelectedReserva(found || null);
      } else if (selectedReserva) {
        const updatedSelected = resp.data.find((r) => r.id === selectedReserva.id);
        setSelectedReserva(updatedSelected || null);
      }
    } catch (err: any) {
      setErrorMessage(err.message || tr('ReservasPage.error_al_cargar_la_lista_de_reservas'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReservas(currentPage, pageSize);
  }, []);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    loadReservas(newPage, pageSize);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    loadReservas(1, newSize);
  };

  const handleSelectReserva = (reserva: Reserva) => {
    setSelectedReserva(reserva);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleCancel = () => {
    setSelectedReserva(null);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSaveEstado = async (id: number, estado: EstadoReserva) => {
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const updated = await reservasService.actualizarEstadoReserva(id, { estado });
      setSuccessMessage(tr('ReservasPage.estado_de_reserva_actualizado_correctamente'));
      await loadReservas(currentPage, pageSize, updated.id);
    } catch (err: any) {
      setErrorMessage(err.message || tr('ReservasPage.error_al_actualizar_el_estado_de_la'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setIsDeleting(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await reservasService.eliminarReserva(id);
      setSuccessMessage(tr('ReservasPage.reserva_eliminada_correctamente'));
      setSelectedReserva(null);
      const targetPage = reservas.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
      await loadReservas(targetPage, pageSize);
    } catch (err: any) {
      setErrorMessage(err.message || tr('ReservasPage.error_al_eliminar_la_reserva'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-layout">
        <aside className="page-form-col">
          {selectedReserva?.requierePago ? <p className="item-card"><Lectura>{tr('ReservasPage.reserva_con_pago_consulta_su_estado_en')}</Lectura></p> : <ReservaForm
            reserva={selectedReserva}
            isSaving={isSaving}
            isDeleting={isDeleting}
            errorMessage={errorMessage}
            successMessage={successMessage}
            onSaveEstado={handleSaveEstado}
            onDelete={handleDelete}
            onCancel={handleCancel}
          />}
          {selectedReserva && <CredencialReserva key={`${selectedReserva.id}-${selectedReserva.estado}`} id={selectedReserva.id} />}
        </aside>

        <section className="page-list-col">
          <ReservaList
            reservas={reservas}
            selectedReservaId={selectedReserva?.id || null}
            isLoading={isLoading}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onSelectReserva={handleSelectReserva}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </section>
      </div>
    </div>
  );
};
