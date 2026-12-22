import { useTranslation } from 'react-i18next';
import { Lectura } from '../presentacion/Lectura';
import { estadoVisible, tr, locale } from '../presentacion/idioma';
import { useConsulta } from '../useConsulta.js';
import { useState, useEffect, useCallback } from "react";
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
  (c / 100).toLocaleString(locale(), { style: "currency", currency: "EUR" });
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
  useTranslation();
  const [ahora, actualizarHora] = useState(Date.now);
  const [errorDevolucion, fallo] = useState("");
  const [pagina, ir] = useState(1);
  const [filtros, filtrar] = useState("");
  const [version, recargar] = useState(0);
  const [ocupado, enCurso] = useState(false);
  const consulta = useCallback((signal: AbortSignal) =>
    apiClient<RespuestaPaginada<Pago>>("/admin/pagos?page=" + pagina + "&" + filtros, { signal }),
    [pagina, filtros],
  );
  const resultado = useConsulta(consulta, version);
  const datos = resultado?.datos;
  const error = resultado?.fallo ? tr('PagosPage.no_se_han_podido_consultar_los_pagos') : errorDevolucion;
  useEffect(() => {
    const proxima = Math.min(...(datos?.data ?? [])
      .filter(p => p.intent && !p.reembolso && !p.reserva.continuidad)
      .map(p => Date.parse(p.reserva.fechaFin)).filter(fin => fin > ahora));
    if (!Number.isFinite(proxima)) return;
    const reloj = window.setTimeout(() => actualizarHora(Date.now()), Math.min(2147483647, Math.max(0, proxima - Date.now())));
    return () => window.clearTimeout(reloj);
  }, [datos, ahora]);
  async function devolver(p: Pago) {
    if (
      !window.confirm(
        (tr('PagosPage.solicitar_a_stripe_la_devolucion_de_prueba') + ' ') +
          euros(p.centimos - p.devuelto) +
          (' ' + tr('PagosPage.de_la_reserva')) +
          p.reservaId +
          tr('PagosPage.se_registrara_tu_intervencion'),
      )
    )
      return;
    enCurso(true);
    try {
      await apiClient("/admin/pagos/" + p.id + "/devolver", { method: "POST" });
      fallo("");
      recargar((n) => n + 1);
    } catch {
      fallo(
        tr('PagosPage.no_se_pudo_tramitar_la_devolucion_actualiza'),
      );
    } finally {
      enCurso(false);
    }
  }
  return (
    <div className="page-container">
      <section className="list-card">
        <header className="list-header">
          <h1 className="card-title">{tr('DetalleReserva.pagos_de_prueba')}</h1>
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
            fallo("");
            ir(1);
            filtrar(query.toString());
            recargar((n) => n + 1);
          }}
        >
          <label className="form-field">
            {tr('BarraBusquedaPlazas.buscar') + ' '}<input
              name="q"
              className="form-input"
              placeholder={tr('PagosPage.persona_plaza_o_referencia')}
              maxLength={120}
            />
          </label>
          <label className="form-field">
            {tr('MisReservas.estado_2') + ' '}<select name="estado" className="form-select">
              <option value="">{tr('PagosPage.todos')}</option>
              {estados.map((s) => (
                <option key={s} value={s}>
                  {estadoVisible(s)}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            {tr('MisIngresos.desde') + ' '}<input type="date" name="desde" className="form-input" />
          </label>
          <label className="form-field">
            {tr('MisIngresos.hasta') + ' '}<input type="date" name="hasta" className="form-input" />
          </label>
          <button className="btn btn-primary">{tr('PagosPage.consultar')}</button>
        </form>
        {error && (
          <p role="alert" className="alert alert-error">
            {error}
          </p>
        )}
        {!error && !datos && <p role="status">{tr('PagosPage.cargando_pagos')}</p>}
        {datos?.data.length === 0 && (
          <p className="empty-state"><Lectura>{tr('PagosPage.no_hay_pagos_con_estos_filtros')}</Lectura></p>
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
                    {tr('Denunciar.reserva')}{p.reservaId} · {euros(p.centimos)}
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
                      ? tr('MisIngresos.devuelto_parcialmente')
                      : estadoVisible(p.estado)}
                  </span>
                </div>
                <p>
                  {p.proveedor} · {p.prueba ? tr('PagosPage.pruebas') : tr('PagosPage.revisar_entorno')} ·{" "}
                  {new Date(p.creado).toLocaleString(locale())}
                </p>
                <p>
                  {p.reserva.usuario.nombre} (#{p.reserva.usuario.id}) ·{" "}
                  {p.reserva.plaza.titulo} (#{p.reserva.plaza.id}{tr('PagosPage.propietario')}{" "}
                  {p.reserva.plaza.propietario.nombre} (#{p.propietarioId})
                </p>
                <p>
                  {tr('PagosPage.pagado') + ' '}{euros(pagado)} {tr('PagosPage.devuelto') + ' '}{euros(p.devuelto)} {tr('PagosPage.neto') + ' '}{euros(pagado - p.devuelto)}
                </p>
                {p.incidencia && (
                  <p className="alert alert-error">{p.incidencia}</p>
                )}
                <details>
                  <summary>{tr('PagosPage.referencias_y_devoluciones')}</summary>
                  <p>{tr('PagosPage.pago') + ' '}{p.id}</p>
                  <p>
                    {tr('PagosPage.checkout') + ' '}{p.checkout || "—"} {estadoVisible(p.estadoSesion)}
                  </p>
                  <p>{tr('PagosPage.cliente') + ' '}{p.cliente || "—"}</p>
                  <p>{tr('PagosPage.paymentintent') + ' '}{p.intent || "—"}</p>
                  <p>
                    {tr('PagosPage.suscripcion') + ' '}{p.suscripcion || "—"} {estadoVisible(p.estadoSuscripcion)}
                  </p>
                  <p>{tr('PagosPage.factura') + ' '}{p.factura || "—"}</p>
                  {p.reembolso && (
                    <p><Lectura>{tr('PagosPage.referencia_de_devolucion') + ' '}</Lectura>{p.reembolso}</p>
                  )}
                  {p.solicitadoEn && (
                    <p>
                      {new Date(p.solicitadoEn).toLocaleString(locale())} ·{" "}
                      {p.adminReembolso
                        ? tr('PagosPage.administrador') + p.adminReembolso
                        : tr('PagosPage.incidencia_tecnica')}
                    </p>
                  )}
                  {p.intent &&
                    !p.reembolso &&
                    ["APROBADO", "REVISION"].includes(p.estado) &&
                    (p.reserva.estado === "CANCELADA" ||
                      (!p.reserva.continuidad &&
                        Date.parse(p.reserva.fechaFin) <= ahora)) && (
                      <button
                        className="btn btn-danger-outline"
                        disabled={ocupado}
                        onClick={() => devolver(p)}
                      >
                        {p.devuelto > 0
                          ? tr('PagosPage.devolver_el_importe_restante')
                          : tr('PagosPage.solicitar_devolucion_total')}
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
            onPageChange={p => { fallo(""); ir(p); }}
          />
        )}
      </section>
    </div>
  );
}
