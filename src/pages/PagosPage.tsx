import { useState, useEffect } from "react";
import { Pagination } from "../components/Pagination/Pagination.js";
import { apiClient } from "../services/api.client.js";
import type { RespuestaPaginada } from "../types/paginacion.types.js";

type Persona = { id: number; nombre: string };
interface Pago {
  id: string;
  reservaId: number;
  centimos: number;
  creado: string;
  cobrado: string | null;
  estado: string;
  proveedor: string;
  prueba: boolean;
  checkout: string;
  estadoSesion: string;
  cliente: string;
  intent: string;
  factura: string;
  suscripcion: string;
  estadoSuscripcion: string;
  reembolso: string;
  devuelto: number;
  incidencia: string;
  adminReembolso: number;
  solicitadoEn: string;
  propietarioId: number;
  reserva: {
    estado: string;
    fechaFin: string;
    continuidad: boolean;
    usuario: Persona;
    plaza: { id: number; titulo: string; propietario: Persona };
  };
}
const euros = (c: number) =>
  (c / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const estados = [
  "PENDIENTE",
  "EN_PROCESO",
  "APROBADO",
  "RECHAZADO",
  "CANCELADO",
  "EXPIRADO",
  "REEMBOLSO_PENDIENTE",
  "REEMBOLSADO",
  "REEMBOLSADO_PARCIAL",
  "REVISION",
];

export function PagosPage() {
  const [datos, mostrar] = useState<RespuestaPaginada<Pago>>();
  const [error, fallo] = useState("");
  const [pagina, ir] = useState(1);
  const [filtros, filtrar] = useState("");
  const [version, recargar] = useState(0);
  const [ocupado, enCurso] = useState(false);
  useEffect(() => {
    const control = new AbortController();
    mostrar(undefined);
    fallo("");
    apiClient<RespuestaPaginada<Pago>>(
      "/admin/pagos?page=" + pagina + "&" + filtros,
      { signal: control.signal },
    )
      .then((r) => {
        if (!control.signal.aborted) mostrar(r);
      })
      .catch(() => {
        if (!control.signal.aborted)
          fallo("No se han podido consultar los pagos.");
      });
    return () => control.abort();
  }, [pagina, filtros, version]);
  async function devolver(p: Pago) {
    if (
      !window.confirm(
        "¿Solicitar a Stripe la devolución de prueba de " +
          euros(p.centimos - p.devuelto) +
          " de la reserva #" +
          p.reservaId +
          "? Se registrará tu intervención.",
      )
    )
      return;
    enCurso(true);
    try {
      await apiClient("/admin/pagos/" + p.id + "/devolver", { method: "POST" });
      recargar((n) => n + 1);
    } catch {
      fallo(
        "No se pudo tramitar la devolución. Actualiza la lista para comprobar su estado.",
      );
    } finally {
      enCurso(false);
    }
  }
  return (
    <div className="page-container">
      <section className="list-card">
        <header className="list-header">
          <h1 className="card-title">Pagos de prueba</h1>
        </header>
        <form
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "end",
            padding: "1rem",
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const query = new URLSearchParams();
            for (const [k, v] of new FormData(e.currentTarget)) {
              if (!v) continue;
              if (k === "desde" || k === "hasta") {
                const dia = new Date(v + "T00:00:00");
                if (k === "hasta") dia.setDate(dia.getDate() + 1);
                query.set(k, dia.toISOString());
              } else query.set(k, String(v));
            }
            ir(1);
            filtrar(query.toString());
            recargar((n) => n + 1);
          }}
        >
          <label className="form-field">
            Buscar
            <input
              name="q"
              className="form-input"
              placeholder="Persona, plaza o referencia"
              maxLength={120}
            />
          </label>
          <label className="form-field">
            Estado
            <select name="estado" className="form-select">
              <option value="">Todos</option>
              {estados.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Desde
            <input type="date" name="desde" className="form-input" />
          </label>
          <label className="form-field">
            Hasta
            <input type="date" name="hasta" className="form-input" />
          </label>
          <button className="btn btn-primary">Consultar</button>
        </form>
        {error && (
          <p role="alert" className="alert alert-error">
            {error}
          </p>
        )}
        {!error && !datos && <p role="status">Cargando pagos…</p>}
        {datos?.data.length === 0 && (
          <p className="empty-state">No hay pagos con estos filtros.</p>
        )}
        <div className="list-items">
          {datos?.data.map((p) => {
            const parcial = p.estado === "APROBADO" && p.devuelto > 0;
            const pagado = p.cobrado ? p.centimos : 0;
            return (
              <article
                className="item-card"
                key={p.id}
                style={{ overflowWrap: "anywhere" }}
              >
                <div className="item-card-top">
                  <h2 className="item-card-title">
                    Reserva #{p.reservaId} · {euros(p.centimos)}
                  </h2>
                  <span
                    className={
                      "status-badge status-badge--" +
                      (p.estado === "APROBADO" && !parcial
                        ? "success"
                        : "warning")
                    }
                  >
                    {parcial
                      ? "Devuelto parcialmente"
                      : p.estado.replaceAll("_", " ")}
                  </span>
                </div>
                <p>
                  {p.proveedor} · {p.prueba ? "Pruebas" : "Revisar entorno"} ·{" "}
                  {new Date(p.creado).toLocaleString("es-ES")}
                </p>
                <p>
                  {p.reserva.usuario.nombre} (#{p.reserva.usuario.id}) ·{" "}
                  {p.reserva.plaza.titulo} (#{p.reserva.plaza.id}) · Propietario{" "}
                  {p.reserva.plaza.propietario.nombre} (#{p.propietarioId})
                </p>
                <p>
                  Pagado · {euros(pagado)} · Devuelto · {euros(p.devuelto)} ·
                  Neto · {euros(pagado - p.devuelto)}
                </p>
                {p.incidencia && (
                  <p className="alert alert-error">{p.incidencia}</p>
                )}
                <details>
                  <summary>Referencias y devoluciones</summary>
                  <p>Pago · {p.id}</p>
                  <p>
                    Checkout · {p.checkout || "—"} {p.estadoSesion}
                  </p>
                  <p>Cliente · {p.cliente || "—"}</p>
                  <p>PaymentIntent · {p.intent || "—"}</p>
                  <p>
                    Suscripción · {p.suscripcion || "—"} {p.estadoSuscripcion}
                  </p>
                  <p>Factura · {p.factura || "—"}</p>
                  {p.reembolso && (
                    <p>Referencia de devolución · {p.reembolso}</p>
                  )}
                  {p.solicitadoEn && (
                    <p>
                      {new Date(p.solicitadoEn).toLocaleString("es-ES")} ·{" "}
                      {p.adminReembolso
                        ? "Administrador #" + p.adminReembolso
                        : "Incidencia técnica"}
                    </p>
                  )}
                  {p.intent &&
                    !p.reembolso &&
                    ["APROBADO", "REVISION"].includes(p.estado) &&
                    (p.reserva.estado === "CANCELADA" ||
                      (!p.reserva.continuidad &&
                        Date.parse(p.reserva.fechaFin) <= Date.now())) && (
                      <button
                        className="btn btn-danger-outline"
                        disabled={ocupado}
                        onClick={() => devolver(p)}
                      >
                        {p.devuelto > 0
                          ? "Devolver el importe restante"
                          : "Solicitar devolución total"}
                      </button>
                    )}
                </details>
              </article>
            );
          })}
        </div>
        {datos && (
          <Pagination
            currentPage={pagina}
            totalPages={datos.meta.totalPages}
            totalItems={datos.meta.total}
            onPageChange={ir}
          />
        )}
      </section>
    </div>
  );
}
