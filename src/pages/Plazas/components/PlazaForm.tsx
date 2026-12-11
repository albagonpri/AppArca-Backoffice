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
  { value: 'RESALTO', label: 'Resalto pronunciado' },
  { value: 'ENTRADA_ESTRECHA', label: 'Entrada estrecha' },
  { value: 'RAMPA_PRONUNCIADA', label: 'Rampa pronunciada' },
  { value: 'PENDIENTE_PRONUNCIADA', label: 'Pendiente pronunciada' },
  { value: 'GIRO_CERRADO', label: 'Giro cerrado' },
  { value: 'ALTURA_LIMITADA', label: 'Altura limitada' },
  { value: 'ANCHURA_LIMITADA', label: 'Anchura limitada' },
  { value: 'OBSTACULOS', label: 'Obstáculos' },
  { value: 'MANIOBRA_REDUCIDA', label: 'Maniobra reducida' },
  { value: 'SUELO_IRREGULAR', label: 'Suelo irregular' },
  { value: 'VEHICULOS_BAJOS', label: 'Dificultad vehículos bajos' },
  { value: 'OTRA', label: 'Otra dificultad' },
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
      `¿Estás seguro de que deseas eliminar la plaza "${plaza.titulo}" (ID #${plaza.id})?`
    );
    if (confirmed) {
      onDelete(plaza.id);
    }
  };

  return (
    <section className="form-card">
      <div className="card-header">
        <p className="eyebrow">Formulario</p>
        <h2 className="card-title">
          {plaza ? 'Detalle y Edición de Plaza' : 'Plaza'}
        </h2>
        <p className="card-subtitle">
          {plaza
            ? `ID #${plaza.id} — Propietario: ${plaza.propietario?.nombre || `#${plaza.propietarioId}`}`
            : 'Selecciona una plaza del listado para ver su detalle.'}
        </p>
      </div>

      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {!plaza ? (
        <div className="empty-state">
          No hay ninguna plaza seleccionada. Haz clic en cualquiera de las plazas del listado para visualizar sus características y administrarlas.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field form-field--full">
            <label className="form-label" htmlFor="plaza-titulo">
              Título
            </label>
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
              Dirección (construida en backend)
            </label>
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
              Descripción
            </label>
            <textarea
              id="plaza-descripcion"
              className="form-textarea"
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción opcional"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="plaza-precio">
              Precio (/{plaza?.modalidadAlquiler === "MENSUAL" ? "mes" : "hora"})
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
              Largo (m)
            </label>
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
              Ancho (m)
            </label>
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
            <label className="form-label">Opciones</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
              <label className="form-checkbox-label">
                <input
                  type="checkbox"
                  className="form-checkbox"
                  checked={disponible}
                  onChange={(e) => setDisponible(e.target.checked)}
                />
                Disponible para reservas
              </label>

              <label className="form-checkbox-label">
                <input
                  type="checkbox"
                  className="form-checkbox"
                  checked={tieneCamaras}
                  onChange={(e) => setTieneCamaras(e.target.checked)}
                />
                Cámaras de vigilancia
              </label>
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
              Entrada difícil / advertencias de acceso
            </label>
          </div>

          {entradaDificil && (
            <div className="form-field form-field--full" style={{ background: '#F8FAFC', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <span className="form-label" style={{ marginBottom: '8px', display: 'block' }}>
                Dificultades de entrada existentes:
              </span>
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
                    Descripción de otra dificultad
                  </label>
                  <input
                    id="plaza-otra-desc"
                    type="text"
                    className="form-input"
                    value={descripcionEntrada}
                    onChange={(e) => setDescripcionEntrada(e.target.value)}
                    placeholder="Detalla la dificultad de entrada..."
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
              Cancelar
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving || isDeleting}
            >
              {isSaving ? 'Guardando...' : 'Guardar cambios'}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? 'Eliminando...' : 'Eliminar plaza'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
