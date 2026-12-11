import { useEffect, useState, type FormEvent } from 'react';
import { apiClient } from '../../services/api.client';
import type { RespuestaPaginada } from '../../types/paginacion.types';
import { Pagination } from '../../components/Pagination/Pagination';
import './incidencias.css';

const estados: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  EN_REVISION: 'En revisión',
  RESUELTA: 'Resuelta',
  DESESTIMADA: 'Desestimada',
};
const motivos: Record<string, string> = {
  ACCESO: 'Problema de acceso',
  ANUNCIO: 'Información incorrecta',
  CONDUCTA: 'Conducta inapropiada',
  DANOS: 'Daños',
  FRAUDE: 'Posible fraude',
  OTRO: 'Otro motivo',
};
const acciones: Record<string, string> = {
  OBSERVACION: 'Añadir observación interna',
  EN_REVISION: 'Pasar a revisión',
  RESUELTA: 'Resolver incidencia',
  DESESTIMADA: 'Desestimar denuncia',
  BLOQUEAR: 'Bloquear usuario',
  DESBLOQUEAR: 'Desbloquear usuario',
  DESACTIVAR: 'Suspender plaza',
  LEVANTAR_SUSPENSION: 'Levantar suspensión',
  INVALIDAR: 'Invalidar PIN y QR',
};
interface Persona {
  id: number;
  nombre: string;
  correo: string;
  bloqueadoEn: string | null;
}
interface Plaza {
  id: number;
  titulo: string;
  direccion: string;
  disponible: boolean;
  suspendidaEn: string | null;
  propietario: Persona;
}
interface Reserva {
  id: number;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
  usuario: Persona;
  plaza: Plaza;
}
interface Resumen {
  id: number;
  estado: string;
  fecha: string;
  motivo: string;
  plaza: { titulo: string } | null;
  denunciado: { nombre: string } | null;
}
interface Ficha extends Resumen {
  descripcion: string;
  resolucion: string | null;
  denunciado: Persona | null;
  plaza: Plaza | null;
  reserva: Reserva | null;
  relacionadas: Reserva[];
  credencial: { estado: string; revocable: boolean } | null;
  actuaciones: {
    id: number;
    administrador: { nombre: string; id: number };
    fecha: string;
    accion: string;
    motivo: string;
  }[];
}
const fecha = (valor: string) => new Date(valor).toLocaleString('es-ES');

function Detalle({ id, actualizar }: { id: number; actualizar: () => void }) {
  const [ficha, setFicha] = useState<Ficha>();
  const [version, setVersion] = useState(0);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [accion, setAccion] = useState('OBSERVACION');
  const [motivo, setMotivo] = useState('');
  useEffect(() => {
    const control = new AbortController();
    apiClient<Ficha>('/admin/incidencias/' + id, { signal: control.signal })
      .then(setFicha)
      .catch((e: Error) => {
        if (!control.signal.aborted) setError(e.message);
      });
    return () => control.abort();
  }, [id, version]);

  async function guardar(event: FormEvent) {
    event.preventDefault();
    setOcupado(true);
    setError('');
    try {
      await apiClient('/admin/incidencias/' + id + '/actuaciones', {
        method: 'POST',
        body: JSON.stringify({ accion, motivo: motivo.trim() }),
      });
      setAccion('OBSERVACION');
      setMotivo('');
      setFicha(undefined);
      setVersion((v) => v + 1);
      actualizar();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'No se pudo guardar la actuación.',
      );
    } finally {
      setOcupado(false);
    }
  }
  if (!ficha) return <p role="status">{error || 'Cargando incidencia…'}</p>;
  const { denunciado, plaza, reserva, credencial } = ficha;
  const abierta = ['PENDIENTE', 'EN_REVISION'].includes(ficha.estado);
  const opciones = ['OBSERVACION'];
  if (abierta) {
    if (ficha.estado === 'PENDIENTE') opciones.push('EN_REVISION');
    if (denunciado && !denunciado.bloqueadoEn) opciones.push('BLOQUEAR');
    if (plaza && !plaza.suspendidaEn) opciones.push('DESACTIVAR');
    if (credencial?.revocable) opciones.push('INVALIDAR');
    opciones.push('RESUELTA', 'DESESTIMADA');
  }
  if (plaza?.suspendidaEn) opciones.push('LEVANTAR_SUSPENSION');
  if (denunciado?.bloqueadoEn) opciones.push('DESBLOQUEAR');
  return (
    <article className="form-card incidencia-ficha">
      <h2 className="card-title">
        Incidencia #{id} · {estados[ficha.estado]}
      </h2>
      <p>
        {fecha(ficha.fecha)} · {motivos[ficha.motivo]}
      </p>
      <p className="incidencia-texto">{ficha.descripcion}</p>
      {denunciado && (
        <p>
          Usuario #{denunciado.id} · {denunciado.nombre} · {denunciado.correo} ·{' '}
          {denunciado.bloqueadoEn ? 'Bloqueado' : 'Activo'}
        </p>
      )}
      {plaza && (
        <p>
          Plaza #{plaza.id} · {plaza.titulo} · {plaza.direccion} ·{' '}
          {plaza.suspendidaEn ? 'Suspendida desde ' + fecha(plaza.suspendidaEn) : plaza.disponible ? 'Disponible' : 'Inactiva'} · Propietario{' '}
          {plaza.propietario.nombre}
        </p>
      )}
      {reserva && (
        <p>
          Reserva #{reserva.id} · {reserva.estado} · {reserva.plaza.titulo} ·{' '}
          {fecha(reserva.fechaInicio)} – {fecha(reserva.fechaFin)} ·
          Credenciales {credencial?.estado}
        </p>
      )}
      {ficha.relacionadas.length > 0 && (
        <details>
          <summary>Otras reservas relacionadas</summary>
          {ficha.relacionadas.map((r) => (
            <p key={r.id}>
              #{r.id} · {r.plaza.titulo} · {r.estado} · {fecha(r.fechaInicio)} –{' '}
              {fecha(r.fechaFin)}
            </p>
          ))}
        </details>
      )}
      {ficha.resolucion && (
        <p>
          <strong>Resolución</strong> · {ficha.resolucion}
        </p>
      )}
      <form onSubmit={guardar} className="form-grid">
        <label className="form-field">
          Actuación
          <select
            className="form-select"
            value={accion}
            disabled={ocupado}
            onChange={(e) => setAccion(e.target.value)}
          >
            {opciones.map((a) => (
              <option key={a} value={a}>
                {acciones[a]}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          {accion === 'OBSERVACION'
            ? 'Observación interna'
            : 'Motivo o resolución'}
          <textarea
            className="form-textarea"
            required
            rows={3}
            maxLength={2000}
            value={motivo}
            disabled={ocupado}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="alert alert-error">
            {error}
          </p>
        )}
        <button
          className="btn btn-primary"
          disabled={ocupado || !motivo.trim()}
        >
          {acciones[accion]}
        </button>
      </form>
      <h3>Historial de actuaciones</h3>
      {ficha.actuaciones.length === 0 && <p>Sin actuaciones.</p>}
      {ficha.actuaciones.map((a) => (
        <section key={a.id}>
          <strong>{acciones[a.accion]}</strong>
          <p>
            {a.administrador.nombre} (#{a.administrador.id}) · {fecha(a.fecha)}
          </p>
          <p className="incidencia-texto">{a.motivo}</p>
        </section>
      ))}
    </article>
  );
}

export function IncidenciasPage() {
  const [consulta, setConsulta] = useState('');
  const [pagina, setPagina] = useState(1);
  const [seleccion, setSeleccion] = useState<number>();
  const [version, setVersion] = useState(0);
  const [datos, setDatos] = useState<RespuestaPaginada<Resumen>>();
  const [error, setError] = useState('');
  useEffect(() => {
    const control = new AbortController();
    apiClient<RespuestaPaginada<Resumen>>(
      '/admin/incidencias?page=' + pagina + '&' + consulta,
      { signal: control.signal },
    )
      .then((r) => {
        if (!control.signal.aborted) {
          setError('');
          setDatos(r);
          if (pagina > 1 && !r.data.length) setPagina(pagina - 1);
        }
      })
      .catch((e: Error) => {
        if (!control.signal.aborted) setError(e.message);
      });
    return () => control.abort();
  }, [consulta, pagina, version]);
  function filtrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const campos = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const clave of ['estado', 'motivo', 'tipo'])
      if (campos.get(clave)) params.set(clave, String(campos.get(clave)));
    if (campos.get('fecha')) {
      const dia = new Date(campos.get('fecha') + 'T00:00:00');
      params.set('desde', dia.toISOString());
      dia.setDate(dia.getDate() + 1);
      params.set('hasta', dia.toISOString());
    }
    setConsulta(params.toString());
    setPagina(1);
    setSeleccion(undefined);
    setVersion((v) => v + 1);
  }
  return (
    <div className="page-container incidencias">
      <h1 className="card-title">Incidencias</h1>
      <form className="incidencia-filtros" onSubmit={filtrar}>
        {Object.entries({
          estado: estados,
          motivo: motivos,
          tipo: { PLAZA: 'Plaza', USUARIO: 'Usuario' },
        }).map(([clave, lista]) => (
          <label className="form-field" key={clave}>
            {clave === 'estado'
              ? 'Estado'
              : clave === 'tipo'
                ? 'Tipo'
                : 'Motivo'}
            <select name={clave} className="form-select">
              <option value="">Todos</option>
              {Object.entries(lista).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="form-field">
          Fecha
          <input className="form-input" type="date" name="fecha" />
        </label>
        <button className="btn btn-primary">Filtrar</button>
      </form>
      <div className="page-layout">
        <section className="list-card">
          {error && <p role="alert">{error}</p>}
          {datos && (
            <>
              <div className="list-items">
                {!datos.data.length && (
                  <p>No hay incidencias con estos filtros.</p>
                )}
                {datos.data.map((r) => (
                  <button
                    key={r.id}
                    className={
                      'item-card ' + (seleccion === r.id ? 'active' : '')
                    }
                    onClick={() => setSeleccion(r.id)}
                  >
                    <strong>
                      #{r.id} · {r.plaza ? 'Plaza' : 'Usuario'} ·{' '}
                      {r.plaza?.titulo || r.denunciado?.nombre}
                    </strong>
                    <span>
                      {motivos[r.motivo]} · {estados[r.estado]}
                    </span>
                    <span>{fecha(r.fecha)}</span>
                  </button>
                ))}
              </div>
              <Pagination
                currentPage={pagina}
                totalPages={datos.meta.totalPages}
                onPageChange={(n) => {
                  setPagina(n);
                  setSeleccion(undefined);
                }}
              />
            </>
          )}
        </section>
        {seleccion && (
          <Detalle
            key={seleccion}
            id={seleccion}
            actualizar={() => {
              setVersion((v) => v + 1);
              window.dispatchEvent(new Event('incidencias:actualizar'));
            }}
          />
        )}
      </div>
    </div>
  );
}
