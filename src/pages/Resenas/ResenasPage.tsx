import { useEffect, useState, type FormEvent } from "react";
import { Pagination } from "../../components/Pagination/Pagination.js";
import { apiClient } from "../../services/api.client.js";
import type { RespuestaPaginada } from "../../types/paginacion.types.js";
import "./ResenasPage.css";

interface Resena {
  reservaId: number;
  puntuacion: number;
  comentario: string | null;
  fechaCreacion: string;
  moderadaEn: string | null;
  moderadaPorAdminId: number | null;
  motivoModeracion: string | null;
  reserva: { plaza: { id: number; titulo: string }; usuario: { id: number; nombre: string } };
}

function ModerarResena({ resena, actualizar }: { resena: Resena; actualizar: () => void }) {
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const oculta = Boolean(resena.moderadaEn);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    setError("");
    try {
      await apiClient(`/admin/resenas/${resena.reservaId}/moderacion`, {
        method: "PATCH",
        body: JSON.stringify({ oculta: !oculta, motivo: motivo.trim() }),
      });
      setMotivo("");
      actualizar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo moderar la reseña.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <article className="item-card resena-admin">
      <div className="item-card-top">
        <h2 className="item-card-title">{resena.reserva.plaza.titulo} · Plaza #{resena.reserva.plaza.id}</h2>
        <span className={`status-badge status-badge--${oculta ? "warning" : "success"}`}>
          {oculta ? "Oculta" : "Visible"}
        </span>
      </div>
      <p>{resena.puntuacion}/5 · {resena.reserva.usuario.nombre} · Reserva #{resena.reservaId}</p>
      <time dateTime={resena.fechaCreacion}>{new Date(resena.fechaCreacion).toLocaleDateString("es-ES")}</time>
      {resena.comentario && <p className="resena-admin__comentario">{resena.comentario}</p>}
      {resena.motivoModeracion && <p>Última moderación por administrador #{resena.moderadaPorAdminId}. {resena.motivoModeracion}</p>}
      <form className="form-grid" onSubmit={guardar}>
        <label className="form-field">
          <span className="form-label">Motivo de moderación</span>
          <textarea className="form-textarea" value={motivo} maxLength={500} required disabled={guardando}
            onChange={evento => setMotivo(evento.target.value)} />
        </label>
        {error && <p role="alert" className="alert alert-error">{error}</p>}
        <button type="submit" className={`btn btn-${oculta ? "primary" : "danger-outline"}`}
          disabled={guardando || !motivo.trim()}>{oculta ? "Volver a publicar" : "Ocultar reseña"}</button>
      </form>
    </article>
  );
}

export function ResenasPage() {
  const [pagina, setPagina] = useState(1);
  const [version, setVersion] = useState(0);
  const [datos, setDatos] = useState<RespuestaPaginada<Resena>>();
  const [error, setError] = useState("");

  useEffect(() => {
    const control = new AbortController();
    apiClient<RespuestaPaginada<Resena>>(`/admin/resenas?page=${pagina}&limit=10`, { signal: control.signal })
      .then(resultado => {
        if (control.signal.aborted) return;
        if (pagina > Math.max(1, resultado.meta.totalPages)) {
          setPagina(Math.max(1, resultado.meta.totalPages));
        } else {
          setDatos(resultado);
        }
      })
      .catch((err: Error) => { if (!control.signal.aborted) setError(err.message); });
    return () => control.abort();
  }, [pagina, version]);

  return (
    <div className="page-container">
      <section className="list-card">
        <header className="list-header"><h1 className="card-title">Valoraciones y reseñas</h1></header>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        {!datos && !error && <p className="empty-state" role="status">Cargando reseñas…</p>}
        {datos?.data.length === 0 && <p className="empty-state">No hay valoraciones.</p>}
        {datos && (
          <>
            <div className="list-items">
              {datos.data.map(resena => <ModerarResena key={resena.reservaId} resena={resena}
                actualizar={() => { setError(""); setVersion(valor => valor + 1); }} />)}
            </div>
            <Pagination currentPage={datos.meta.page} totalPages={datos.meta.totalPages}
              totalItems={datos.meta.total} onPageChange={nueva => {
                setDatos(undefined);
                setError("");
                setPagina(nueva);
              }} />
          </>
        )}
      </section>
    </div>
  );
}
