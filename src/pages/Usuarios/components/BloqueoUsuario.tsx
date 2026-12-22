import { useTranslation } from 'react-i18next';
import { Lectura } from '../../../presentacion/Lectura';
import { tr, locale } from '../../../presentacion/idioma';
import { useEffect, useState, type FormEvent } from "react";
import { apiClient } from "../../../services/api.client.js";
import { useAuth } from "../../../context/useAuth.js";

type Estado = {
  bloqueado: boolean;
  pausadaEn?: string | null;
  administradorId?: number;
  motivo?: string;
  fecha?: string;
};

export function BloqueoUsuario({ id }: { id: number }) {
  useTranslation();
  const endpoint = `/admin/usuarios/${id}/bloqueo`;
  const { usuario: usuarioActual } = useAuth();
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
      const actualizado = await apiClient<Estado>(endpoint, {
        method: "PATCH",
        body: JSON.stringify({ motivo: motivo.trim(), bloqueado: !estado?.bloqueado }),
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
      <h2 className="card-title">{tr('BloqueoUsuario.bloqueo_de_cuenta')}</h2>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <p role="status">{estado === undefined ? (error ? tr('CredencialReserva.estado_no_disponible') : tr('CredencialReserva.cargando_estado')) : (estado?.bloqueado ? (estado.pausadaEn ? tr('BloqueoUsuario.bloqueada_administrativamente_y_pausada_voluntariamente') : tr('BloqueoUsuario.bloqueada_administrativamente')) : estado?.pausadaEn ? tr('BloqueoUsuario.pausada_voluntariamente') : tr('BloqueoUsuario.activa'))}</p>
      <p><Lectura>{tr('BloqueoUsuario.efecto')}</Lectura></p>
      {estado?.fecha && <p><Lectura>{tr('BloqueoUsuario.ultimo_cambio_por_administrador')}</Lectura>{estado.administradorId} {tr('CredencialReserva.el') + ' '}{new Date(estado.fecha).toLocaleString(locale())}. {estado.motivo}</p>}
      {(estado !== undefined && id !== usuarioActual?.id) && (
        <form className="form-grid" onSubmit={guardar}>
          <label className="form-field">
            <span className="form-label">{tr('Denunciar.motivo')}</span>
            <textarea className="form-textarea" value={motivo} onChange={(event) => setMotivo(event.target.value)} maxLength={500} required />
          </label>
          <button className="btn btn-primary" disabled={guardando || !motivo.trim()}>
            {estado?.bloqueado ? tr('IncidenciasPage.desbloquear_usuario') : tr('IncidenciasPage.bloquear_usuario')}
          </button>
        </form>
      )}
    </section>
  );
}
