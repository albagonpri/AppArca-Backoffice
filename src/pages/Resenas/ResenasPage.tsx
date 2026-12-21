import { useTranslation } from 'react-i18next';
import { Lectura } from '../../presentacion/Lectura';
import { tr, locale } from '../../presentacion/idioma';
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
  useTranslation();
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
      setError(err instanceof Error ? err.message : tr('ResenasPage.no_se_pudo_moderar_la_resena'));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <article className="item-card resena-admin">
      <div className="item-card-top">
        <h2 className="item-card-title">{resena.reserva.plaza.titulo} {tr('ResenasPage.plaza')}{resena.reserva.plaza.id}</h2>
        <span className={`status-badge status-badge--${oculta ? "warning" : "success"}`}>
          {oculta ? tr('ResenasPage.oculta') : tr('ResenasPage.visible')}
        </span>
      </div>
      <p>{resena.puntuacion}/5 · {resena.reserva.usuario.nombre} {tr('ResultadoPago.reserva')}{resena.reservaId}</p>
      <time dateTime={resena.fechaCreacion}>{new Date(resena.fechaCreacion).toLocaleDateString(locale())}</time>
      {resena.comentario && <p className="resena-admin__comentario">{resena.comentario}</p>}
      {resena.motivoModeracion && <p><Lectura>{tr('ResenasPage.ultima_moderacion_por_administrador')}</Lectura>{resena.moderadaPorAdminId}. {resena.motivoModeracion}</p>}
      <form className="form-grid" onSubmit={guardar}>
        <label className="form-field">
          <span className="form-label">{tr('ResenasPage.motivo_de_moderacion')}</span>
          <textarea className="form-textarea" value={motivo} maxLength={500} required disabled={guardando}
            onChange={evento => setMotivo(evento.target.value)} />
        </label>
        {error && <p role="alert" className="alert alert-error">{error}</p>}
        <button type="submit" className={`btn btn-${oculta ? "primary" : "danger-outline"}`}
          disabled={guardando || !motivo.trim()}>{oculta ? tr('ResenasPage.volver_a_publicar') : tr('ResenasPage.ocultar_resena')}</button>
      </form>
    </article>
  );
}

export function ResenasPage() {
  useTranslation();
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
        <header className="list-header"><h1 className="card-title">{tr('ResenasPlaza.valoraciones_y_resenas')}</h1></header>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        {!datos && !error && <p className="empty-state" role="status"><Lectura>{tr('ResenasPlaza.cargando_resenas')}</Lectura></p>}
        {datos?.data.length === 0 && <p className="empty-state"><Lectura>{tr('ResenasPage.no_hay_valoraciones')}</Lectura></p>}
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
