import { useEffect, useState, type FormEvent } from "react";
import { apiClient } from "../../../services/api.client.js";
import { useAuth } from "../../../context/AuthContext.js";

type Estado = {
  bloqueado: boolean;
  pausadaEn?: string | null;
  administradorId?: number;
  motivo?: string;
  fecha?: string;
};

export function BloqueoUsuario({ id }: { id: number }) {
  const endpoint = `/admin/usuarios/${id}/bloqueo`;
  const { usuario: usuarioActual } = useAuth();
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
      const actualizado = await apiClient<Estado>(endpoint, {
        method: "PATCH",
        body: JSON.stringify({ motivo: motivo.trim(), bloqueado: !estado?.bloqueado }),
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
      <h2 className="card-title">Bloqueo de cuenta</h2>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <p role="status">{estado === undefined ? (error ? "Estado no disponible" : "Cargando estado…") : (estado?.bloqueado ? (estado.pausadaEn ? "Bloqueada administrativamente y pausada voluntariamente" : "Bloqueada administrativamente") : estado?.pausadaEn ? "Pausada voluntariamente" : "Activa")}</p>
      {estado?.fecha && <p>Último cambio por administrador #{estado.administradorId} el {new Date(estado.fecha).toLocaleString("es-ES")}. {estado.motivo}</p>}
      {(estado !== undefined && id !== usuarioActual?.id) && (
        <form className="form-grid" onSubmit={guardar}>
          <label className="form-field">
            <span className="form-label">Motivo</span>
            <textarea className="form-textarea" value={motivo} onChange={(event) => setMotivo(event.target.value)} maxLength={500} required />
          </label>
          <button className="btn btn-primary" disabled={guardando || !motivo.trim()}>
            {estado?.bloqueado ? "Desbloquear usuario" : "Bloquear usuario"}
          </button>
        </form>
      )}
    </section>
  );
}
