import { useTranslation } from 'react-i18next';
import { tr } from '../../../presentacion/idioma';
import React, { useEffect, useState } from 'react';
import type { Plaza, ActualizarPlazaRequest, DificultadEntrada } from '../../../types/plaza.types.js';

interface PlazaFormProps {
  plaza: Plaza | null;
  isSaving: boolean;
  isDeleting: boolean;
  errorMessage: string;
  successMessage: string;
  onSave: (id: number, data: ActualizarPlazaRequest) => void;
  onDelete: (id: number) => void;
  onCancel: () => void;
}

const TODAS_DIFICULTADES: { value: DificultadEntrada; label: string }[] = [
  { value: 'RESALTO', get label() { return tr('PlazaForm.resalto_pronunciado'); } },
  { value: 'ENTRADA_ESTRECHA', get label() { return tr('plaza.entrada_estrecha'); } },
  { value: 'RAMPA_PRONUNCIADA', get label() { return tr('plaza.rampa_pronunciada'); } },
  { value: 'PENDIENTE_PRONUNCIADA', get label() { return tr('plaza.pendiente_pronunciada'); } },
  { value: 'GIRO_CERRADO', get label() { return tr('PlazaForm.giro_cerrado'); } },
  { value: 'ALTURA_LIMITADA', get label() { return tr('PlazaForm.altura_limitada'); } },
  { value: 'ANCHURA_LIMITADA', get label() { return tr('plaza.anchura_limitada'); } },
  { value: 'OBSTACULOS', get label() { return tr('PlazaForm.obstaculos'); } },
  { value: 'MANIOBRA_REDUCIDA', get label() { return tr('PlazaForm.maniobra_reducida'); } },
  { value: 'SUELO_IRREGULAR', get label() { return tr('plaza.suelo_irregular'); } },
  { value: 'VEHICULOS_BAJOS', get label() { return tr('PlazaForm.dificultad_vehiculos_bajos'); } },
  { value: 'OTRA', get label() { return tr('PlazaForm.otra_dificultad'); } },
];

export const PlazaForm: React.FC<PlazaFormProps> = ({
  plaza,
  isSaving,
  isDeleting,
  errorMessage,
  successMessage,
  onSave,
  onDelete,
  onCancel,
}) => {
  useTranslation();
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precioHora, setPrecioHora] = useState<number>(0);
  const [largo, setLargo] = useState<number>(0);
  const [ancho, setAncho] = useState<number>(0);
  const [disponible, setDisponible] = useState(true);
  const [tieneCamaras, setTieneCamaras] = useState(false);
  const [entradaDificil, setEntradaDificil] = useState(false);
  const [dificultadesEntrada, setDificultadesEntrada] = useState<DificultadEntrada[]>([]);
  const [descripcionEntrada, setDescripcionEntrada] = useState('');

  useEffect(() => {
    if (plaza) {
      setTitulo(plaza.titulo || '');
      setDescripcion(plaza.descripcion || '');
      setPrecioHora(Number(plaza.modalidadAlquiler === "MENSUAL" ? plaza.precioMensual : plaza.precioHora));
      setLargo(plaza.largo ?? 0);
      setAncho(plaza.ancho ?? 0);
      setDisponible(plaza.disponible ?? true);
      setTieneCamaras(plaza.tieneCamaras ?? false);
      setEntradaDificil(plaza.entradaDificil ?? false);
      setDificultadesEntrada(plaza.dificultadesEntrada || []);
      setDescripcionEntrada(plaza.descripcionEntrada || '');
    } else {
      setTitulo('');
      setDescripcion('');
      setPrecioHora(0);
      setLargo(0);
      setAncho(0);
      setDisponible(true);
      setTieneCamaras(false);
      setEntradaDificil(false);
      setDificultadesEntrada([]);
      setDescripcionEntrada('');
    }
  }, [plaza]);

  const handleToggleDificultad = (dif: DificultadEntrada) => {
    setDificultadesEntrada((prev) =>
      prev.includes(dif) ? prev.filter((d) => d !== dif) : [...prev, dif]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plaza) return;

    const payload: ActualizarPlazaRequest = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || null,
      ...(plaza.modalidadAlquiler === "MENSUAL" ? {precioMensual: precioHora} : {precioHora}),
      largo: Number(largo),
      ancho: Number(ancho),
      disponible,
      tieneCamaras,
      entradaDificil,
      dificultadesEntrada: entradaDificil ? dificultadesEntrada : [],
      descripcionEntrada: entradaDificil && dificultadesEntrada.includes('OTRA') ? descripcionEntrada.trim() : null,
    };

    onSave(plaza.id, payload);
  };

  const handleDelete = () => {
    if (!plaza) return;
    const confirmed = window.confirm(
      tr('PlazaForm.estas_seguro_de_que_deseas_eliminar_la', { v0: plaza.titulo, v1: plaza.id })
    );
    if (confirmed) {
      onDelete(plaza.id);
    }
  };

  return (
    <section className="form-card">
      <div className="card-header">
        <p className="eyebrow">{tr('PlazaForm.formulario')}</p>
        <h2 className="card-title">
          {plaza ? tr('PlazaForm.detalle_y_edicion_de_plaza') : tr('MisIngresos.plaza')}
        </h2>
        <p className="card-subtitle">
          {plaza
            ? tr('PlazaForm.id_propietario', { v0: plaza.id, v1: plaza.propietario?.nombre || `#${plaza.propietarioId}` })
            : tr('PlazaForm.selecciona_una_plaza_del_listado_para_ver')}
        </p>
      </div>

      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {!plaza ? (
        <div className="empty-state">
          {tr('PlazaForm.no_hay_ninguna_plaza_seleccionada_haz_clic') + ' '}</div>
      ) : (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="plaza-titulo">
              {tr('DetallePlaza.titulo') + ' '}</label>
            <input
              id="plaza-titulo"
              type="text"
              className="form-input"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="plaza-direccion">
              {tr('PlazaForm.direccion_construida_en_backend') + ' '}</label>
            <input
              id="plaza-direccion"
              type="text"
              className="form-input"
              value={plaza.direccion}
              disabled
            />
          </div>

          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="plaza-descripcion">
              {tr('Denunciar.descripcion') + ' '}</label>
            <textarea
              id="plaza-descripcion"
              className="form-textarea"
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder={tr('PlazaForm.descripcion_opcional')}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="plaza-precio">
              {tr('PlazaForm.precio')}{plaza?.modalidadAlquiler === "MENSUAL" ? "mes" : "hora"})
            </label>
            <input
              id="plaza-precio"
              type="number"
              step="0.01"
              min="0"
              className="form-input"
              value={precioHora}
              onChange={(e) => setPrecioHora(parseFloat(e.target.value) || 0)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="plaza-largo">
              {tr('FormularioPlaza.largo_m') + ' '}</label>
            <input
              id="plaza-largo"
              type="number"
              step="0.01"
              min="0"
              className="form-input"
              value={largo}
              onChange={(e) => setLargo(parseFloat(e.target.value) || 0)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="plaza-ancho">
              {tr('FormularioPlaza.ancho_m') + ' '}</label>
            <input
              id="plaza-ancho"
              type="number"
              step="0.01"
              min="0"
              className="form-input"
              value={ancho}
              onChange={(e) => setAncho(parseFloat(e.target.value) || 0)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">{tr('PlazaForm.opciones')}</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
              <label className="form-checkbox-label">
                <input
                  type="checkbox"
                  className="form-checkbox"
                  checked={disponible}
                  onChange={(e) => setDisponible(e.target.checked)}
                />
                {tr('PlazaForm.disponible_para_reservas') + ' '}</label>

              <label className="form-checkbox-label">
                <input
                  type="checkbox"
                  className="form-checkbox"
                  checked={tieneCamaras}
                  onChange={(e) => setTieneCamaras(e.target.checked)}
                />
                {tr('PlazaForm.camaras_de_vigilancia') + ' '}</label>
            </div>
          </div>

          <div className="form-field form-field--full">
            <label className="form-checkbox-label">
              <input
                type="checkbox"
                className="form-checkbox"
                checked={entradaDificil}
                onChange={(e) => setEntradaDificil(e.target.checked)}
              />
              {tr('PlazaForm.entrada_dificil_advertencias_de_acceso') + ' '}</label>
          </div>

          {entradaDificil && (
            <div className="form-field form-field--full" style={{ background: 'var(--fondo)', padding: '12px', borderRadius: '8px', border: '1px solid var(--borde-tematico, #E2E8F0)' }}>
              <span className="form-label" style={{ marginBottom: '8px', display: 'block' }}>
                {tr('PlazaForm.dificultades_de_entrada_existentes') + ' '}</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))', gap: '8px' }}>
                {TODAS_DIFICULTADES.map((d) => (
                  <label key={d.value} className="form-checkbox-label" style={{ fontSize: '0.85rem' }}>
                    <input
                      type="checkbox"
                      className="form-checkbox"
                      checked={dificultadesEntrada.includes(d.value)}
                      onChange={() => handleToggleDificultad(d.value)}
                    />
                    {d.label}
                  </label>
                ))}
              </div>

              {dificultadesEntrada.includes('OTRA') && (
                <div style={{ marginTop: '12px' }}>
                  <label className="form-label" htmlFor="plaza-otra-desc">
                    {tr('PlazaForm.descripcion_de_otra_dificultad') + ' '}</label>
                  <input
                    id="plaza-otra-desc"
                    type="text"
                    className="form-input"
                    value={descripcionEntrada}
                    onChange={(e) => setDescripcionEntrada(e.target.value)}
                    placeholder={tr('PlazaForm.detalla_la_dificultad_de_entrada')}
                    required
                  />
                </div>
              )}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={isSaving || isDeleting}
            >
              {tr('MiPerfil.cancelar') + ' '}</button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving || isDeleting}
            >
              {isSaving ? tr('perfil.guardando') : tr('MiPerfil.guardar_cambios')}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? tr('perfil.eliminando') : tr('MiPlaza.eliminar_plaza')}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
