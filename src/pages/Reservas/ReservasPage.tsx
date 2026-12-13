import { CredencialReserva } from "./components/CredencialReserva.js";
import React, { useEffect, useState } from "react";
import { reservasService } from "../../services/reservas.service.js";
import type { Reserva, EstadoReserva } from "../../types/reserva.types.js";
import { ReservaForm } from "./components/ReservaForm.js";
import { ReservaList } from "./components/ReservaList.js";

export const ReservasPage: React.FC = () => {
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
      setErrorMessage(err.message || "Error al cargar la lista de reservas.");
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
      setSuccessMessage("Estado de reserva actualizado correctamente.");
      await loadReservas(currentPage, pageSize, updated.id);
    } catch (err: any) {
      setErrorMessage(err.message || "Error al actualizar el estado de la reserva.");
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
      setSuccessMessage("Reserva eliminada correctamente.");
      setSelectedReserva(null);
      const targetPage = reservas.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
      await loadReservas(targetPage, pageSize);
    } catch (err: any) {
      setErrorMessage(err.message || "Error al eliminar la reserva.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-layout">
        <aside className="page-form-col">
          {selectedReserva?.requierePago ? <p className="item-card">Reserva con pago. Consulta su estado en Pagos.</p> : <ReservaForm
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
