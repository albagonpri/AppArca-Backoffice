import { useTranslation } from 'react-i18next';
import { Lectura } from '../../presentacion/Lectura';
import { tr } from '../../presentacion/idioma';
import { CredencialReserva } from "./components/CredencialReserva.js";
import { useListado } from '../../useConsulta.js';
import React, { useState } from "react";
import { reservasService } from "../../services/reservas.service.js";
import type { Reserva, EstadoReserva } from "../../types/reserva.types.js";
import { ReservaForm } from "./components/ReservaForm.js";
import { ReservaList } from "./components/ReservaList.js";

export const ReservasPage: React.FC = () => {
  useTranslation();
  const {
    filas: reservas, seleccionada: selectedReserva, seleccionar: setSelectedReserva,
    isLoading, fallo, currentPage, pageSize, totalItems, totalPages,
    handlePageChange, handlePageSizeChange, recargar,
  } = useListado(reservasService.getReservas);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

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
      recargar(currentPage, updated.id);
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
      recargar(targetPage);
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
          {selectedReserva?.requierePago ? <p className="item-card"><Lectura>{tr('ReservasPage.reserva_con_pago_consulta_su_estado_en')}</Lectura></p> : <ReservaForm key={"formulario-" + (selectedReserva?.id ?? "sin-seleccion")}
            reserva={selectedReserva}
            isSaving={isSaving}
            isDeleting={isDeleting}
            errorMessage={errorMessage || (fallo && (fallo.message || tr('ReservasPage.error_al_cargar_la_lista_de_reservas'))) || ''}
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
