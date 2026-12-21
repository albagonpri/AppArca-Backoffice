import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { apiClient } from "../services/api.client";
import { locale, tr } from "../presentacion/idioma";
import { Lectura } from "../presentacion/Lectura";

const ruta = "/admin/zbe";
const campos = [
  "municipio",
  "codigo",
  "nombre",
  "enlace",
  "descarga",
  "licencia",
  "actualizada",
  "desde",
  "hasta",
] as const;
type Ficha = Record<(typeof campos)[number], string | null> & {
  edicion?: string;
  fuente?: string;
  estado: string;
  consultada?: string;
  vertices?: number;
  normativa: { revisada: string; fuentes: string[] } | null;
};
const nueva: Ficha = {
  municipio: "",
  codigo: "",
  nombre: "",
  enlace: "",
  descarga: "",
  licencia: "",
  actualizada: null,
  desde: null,
  hasta: null,
  estado: "desconocido",
  normativa: null,
};
const plantilla = JSON.stringify(
  {
    version: 1,
    fuentes: [""],
    revisada: "",
    excepciones: "",
    huso: "Europe/Madrid",
    horario: null,
    festivos: {},
    fases: [
      {
        desde: "",
        hasta: "",
        grupos: [{ etiquetas: [], estado: "insuficiente", motivo: "" }],
      },
    ],
  },
  null,
  2,
);
function Editor({
  zona,
  cerrar,
  guardar,
}: {
  zona: Ficha;
  cerrar: () => void;
  guardar: () => void;
}) {
  const [f, set] = useState(zona);
  const [reglas, escribir] = useState(
    zona.normativa ? JSON.stringify(zona.normativa, null, 2) : "",
  );
  const [archivo, adjuntar] = useState<File>();
  const [error, fallo] = useState("");
  const [ocupado, enviar] = useState(false);
  async function publicar(evento: FormEvent) {
    evento.preventDefault();
    enviar(true);
    fallo("");
    try {
      if (archivo && archivo.size > 2800000) throw new Error(tr("zbe.tamano"));
      const geo = archivo && JSON.parse(await archivo.text());
      const geometria = geo?.type === "Feature" ? geo.geometry : geo;
      if (
        archivo &&
        (geo?.crs || !["Polygon", "MultiPolygon"].includes(geometria?.type))
      )
        throw new Error(tr("zbe.archivo"));
      const normativa = reglas.trim() ? JSON.parse(reglas) : null;
      await apiClient(ruta, {
        method: "POST",
        body: JSON.stringify({ ...f, geometria, normativa }),
      });
      guardar();
    } catch (e) {
      fallo(
        e instanceof SyntaxError
          ? tr("zbe.json")
          : e instanceof Error
            ? e.message
            : tr("zbe.error"),
      );
    } finally {
      enviar(false);
    }
  }
  return (
    <form className="form-card form-grid" onSubmit={publicar}>
      <h2 className="card-title">
        {zona.edicion ? tr("zbe.editar") : tr("zbe.nueva")}
      </h2>
      <p>
        <Lectura>{tr("zbe.ayuda")}</Lectura>
      </p>
      {campos.map((c) => {
        const fecha = ["actualizada", "desde", "hasta"].includes(c);
        return (
          <label className="form-field" key={c}>
            <span className="form-label">{tr("zbe." + c)}</span>
            <input
              className="form-input"
              name={c}
              type={
                ["enlace", "descarga", "licencia"].includes(c) ? "url" : "text"
              }
              value={f[c] ?? ""}
              required={!fecha}
              readOnly={!!zona.edicion && ["municipio", "codigo"].includes(c)}
              placeholder={fecha ? "AAAA-MM-DDThh:mm:ssZ" : undefined}
              onChange={(e) => set({ ...f, [c]: e.target.value || null })}
            />
          </label>
        );
      })}
      <label className="form-field">
        <span className="form-label">{tr("zbe.estado")}</span>
        <select
          className="form-select"
          name="estado"
          value={f.estado}
          onChange={(e) => set({ ...f, estado: e.target.value })}
        >
          {["desconocido", "active", "inactive"].map((x) => (
            <option key={x} value={x}>
              {tr("zbe." + x)}
            </option>
          ))}
        </select>
      </label>
      <label className="form-field">
        <span className="form-label">{tr("zbe.archivo")}</span>
        <input
          type="file"
          accept=".geojson,.json"
          required={!zona.edicion}
          onChange={(e) => adjuntar(e.target.files?.[0])}
        />
        {zona.edicion && <small>{tr("zbe.conservar")}</small>}
      </label>
      <label className="form-field">
        <span className="form-label">{tr("zbe.normativa")}</span>
        <textarea
          className="form-textarea"
          rows={14}
          name="normativa"
          value={reglas}
          onChange={(e) => escribir(e.target.value)}
        />
      </label>
      {!reglas && (
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() => escribir(plantilla)}
        >
          {tr("zbe.plantilla")}
        </button>
      )}
      <details>
        <summary>{tr("zbe.formato")}</summary>
        <p>{tr("zbe.guia")}</p>
        <code>CERO · ECO · C · B · SIN_DISTINTIVO</code>
        <br />
        <code>
          compatible · advertencia · autorizacion · incompatible · insuficiente
        </code>
      </details>
      <label>
        <input type="checkbox" required /> {tr("zbe.confirmar")}
      </label>
      {error && (
        <p role="alert" className="alert alert-error">
          {error}
        </p>
      )}
      <button className="btn btn-primary" disabled={ocupado}>
        {tr("zbe.publicar")}
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        disabled={ocupado}
        onClick={cerrar}
      >
        {tr("zbe.cancelar")}
      </button>
    </form>
  );
}

export function ZbePage() {
  useTranslation();
  const [zonas, cargar] = useState<Ficha[]>([]);
  const [seleccion, elegir] = useState<Ficha>();
  const [texto, filtrar] = useState("");
  const [mensaje, avisar] = useState("");
  const [revision, refrescar] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    apiClient<Ficha[]>(ruta, { signal: c.signal })
      .then((v) => {
        if (!c.signal.aborted) cargar(v);
      })
      .catch(() => {
        if (!c.signal.aborted) avisar(tr("zbe.error"));
      });
    return () => c.abort();
  }, [revision]);
  const visibles = zonas.filter((z) =>
    [z.municipio, z.nombre, z.fuente]
      .join(" ")
      .toLowerCase()
      .includes(texto.trim().toLowerCase()),
  );
  return (
    <div className="page-container zbe-admin">
      <h1>{tr("zbe.titulo")}</h1>
      <p role="status">{mensaje}</p>
      {seleccion ? (
        <Editor
          zona={seleccion}
          cerrar={() => elegir(undefined)}
          guardar={() => {
            elegir(undefined);
            avisar(tr("zbe.guardada"));
            refrescar((r) => r + 1);
          }}
        />
      ) : (
        <>
          <div className="form-card form-grid">
            <label className="form-field">
              <span className="form-label">
                {tr("zbe.buscar")} ({visibles.length})
              </span>
              <input
                type="search"
                className="form-input"
                value={texto}
                onChange={(e) => filtrar(e.target.value)}
              />
            </label>
            <button
              className="btn btn-primary"
              onClick={() => {
                avisar("");
                elegir(nueva);
              }}
            >
              {tr("zbe.nueva")}
            </button>
          </div>
          <div className="zbe-fichas">
            {visibles.map((z) => (
              <article
                className="form-card form-grid"
                key={z.edicion + ":" + z.codigo}
              >
                <h2 className="card-title">
                  {z.municipio} · {z.nombre}
                </h2>
                <a
                  href={z.enlace ?? undefined}
                  target="_blank"
                  rel="noreferrer"
                >
                  {z.fuente}
                </a>
                <p>
                  {tr("zbe." + z.estado)} · {z.vertices} {tr("zbe.vertices")}
                </p>
                <p>
                  {tr("zbe.actualizada")} ·{" "}
                  {z.actualizada
                    ? new Date(z.actualizada).toLocaleDateString(locale())
                    : "—"}
                </p>
                <p>
                  {tr("zbe.revision")} ·{" "}
                  {z.normativa?.revisada ?? tr("zbe.desconocido")}
                </p>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    avisar("");
                    elegir(z);
                    window.scrollTo(0, 0);
                  }}
                >
                  {tr("zbe.editar")}
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
