import { useTranslation } from 'react-i18next';
import { Lectura } from '../../../presentacion/Lectura';
import { tr, locale } from '../../../presentacion/idioma';
import { useEffect, useState, type FormEvent } from "react";
import { apiClient } from "../../../services/api.client.js";

const etiquetas = {
  get SIN_CREDENCIAL() { return tr('CredencialReserva.sin_credenciales'); },
  get PENDIENTE_ACTIVACION() { return tr('CredencialReserva.pendientes_de_activacion'); },
  get ACTIVA() { return tr('CredencialReserva.activas'); },
  get CADUCADA() { return tr('CredencialReserva.caducadas'); },
  get INVALIDADA() { return tr('CredencialReserva.invalidadas'); },
};

type Estado = {
  estado: keyof typeof etiquetas;
  revocable: boolean;
  invalidadaPorAdminId?: number;
  invalidadaEn?: string;
  motivoInvalidacion?: string;
};

export function CredencialReserva({ id }: { id: number }) {
  useTranslation();
  const endpoint = `/admin/reservas/${id}/credenciales`;
  const [estado, setEstado] = useState<Estado>();
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const solicitud = new AbortController();
    const { signal } = solicitud;
    queueMicrotask(async () => {
      if (signal.aborted) return;
      try {
        const datos = await apiClient<Estado>(endpoint, { signal });
        if (!signal.aborted) setEstado(datos);
      } catch (err) {
        if (!signal.aborted && err instanceof Error) setError(err.message);
      }
    });
    return () => solicitud.abort();
  }, [endpoint]);

  async function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setGuardando(true);
    try {
      const actualizado = await apiClient<Estado>(`${endpoint}/invalidar`, {
        method: "PATCH",
        body: JSON.stringify({ motivo: motivo.trim() }),
      });
      setEstado(actualizado);
      setMotivo("");
    } catch (err) {
      setError(err instanceof Error ? err.message : tr('EditarValoracion.no_se_pudo_completar_la_accion'));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="form-card" style={{ marginTop: 16, overflowWrap: "anywhere" }}>
      <h2 className="card-title">{tr('CredencialReserva.credenciales_de_acceso')}</h2>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <p role="status">{estado === undefined ? (error ? tr('CredencialReserva.estado_no_disponible') : tr('CredencialReserva.cargando_estado')) : (estado && etiquetas[estado.estado])}</p>
      {estado?.invalidadaPorAdminId && estado.invalidadaEn && (
        <p><Lectura>{tr('CredencialReserva.invalidadas_por_administrador')}</Lectura>{estado.invalidadaPorAdminId} {tr('CredencialReserva.el') + ' '}{new Date(estado.invalidadaEn).toLocaleString(locale())}. {estado.motivoInvalidacion}</p>
      )}
      {(estado?.revocable) && (
        <form className="form-grid" onSubmit={guardar}>
          <label className="form-field">
            <span className="form-label">{tr('Denunciar.motivo')}</span>
            <textarea className="form-textarea" value={motivo} onChange={(event) => setMotivo(event.target.value)} maxLength={500} required />
          </label>
          <button className="btn btn-danger" disabled={guardando || !motivo.trim()}>
            {tr('IncidenciasPage.invalidar_pin_y_qr')}
          </button>
        </form>
      )}
    </section>
  );
}
