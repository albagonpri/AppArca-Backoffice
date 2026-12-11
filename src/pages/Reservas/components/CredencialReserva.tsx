import { useEffect, useState, type FormEvent } from "react";
import { apiClient } from "../../../services/api.client.js";

const etiquetas = {
  SIN_CREDENCIAL: "Sin credenciales",
  PENDIENTE_ACTIVACION: "Pendientes de activación",
  ACTIVA: "Activas",
  CADUCADA: "Caducadas",
  INVALIDADA: "Invalidadas",
};

type Estado = {
  estado: keyof typeof etiquetas;
  revocable: boolean;
  invalidadaPorAdminId?: number;
  invalidadaEn?: string;
  motivoInvalidacion?: string;
};

export function CredencialReserva({ id }: { id: number }) {
  const endpoint = `/admin/reservas/${id}/credenciales`;
  const [estado, setEstado] = useState<Estado>();
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const solicitud = new AbortController();
    apiClient<Estado>(endpoint, { signal: solicitud.signal })
      .then(setEstado)
      .catch((err: Error) => {
        if (!solicitud.signal.aborted) setError(err.message);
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
      setError(err instanceof Error ? err.message : "No se pudo completar la acción.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="form-card" style={{ marginTop: 16, overflowWrap: "anywhere" }}>
      <h2 className="card-title">Credenciales de acceso</h2>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <p role="status">{estado === undefined ? (error ? "Estado no disponible" : "Cargando estado…") : (estado && etiquetas[estado.estado])}</p>
      {estado?.invalidadaPorAdminId && estado.invalidadaEn && (
        <p>Invalidadas por administrador #{estado.invalidadaPorAdminId} el {new Date(estado.invalidadaEn).toLocaleString("es-ES")}. {estado.motivoInvalidacion}</p>
      )}
      {(estado?.revocable) && (
        <form className="form-grid" onSubmit={guardar}>
          <label className="form-field">
            <span className="form-label">Motivo</span>
            <textarea className="form-textarea" value={motivo} onChange={(event) => setMotivo(event.target.value)} maxLength={500} required />
          </label>
          <button className="btn btn-danger" disabled={guardando || !motivo.trim()}>
            {"Invalidar PIN y QR"}
          </button>
        </form>
      )}
    </section>
  );
}
