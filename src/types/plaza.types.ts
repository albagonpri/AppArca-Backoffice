export type DificultadEntrada =
  | 'RESALTO'
  | 'ENTRADA_ESTRECHA'
  | 'RAMPA_PRONUNCIADA'
  | 'PENDIENTE_PRONUNCIADA'
  | 'GIRO_CERRADO'
  | 'ALTURA_LIMITADA'
  | 'ANCHURA_LIMITADA'
  | 'OBSTACULOS'
  | 'MANIOBRA_REDUCIDA'
  | 'SUELO_IRREGULAR'
  | 'VEHICULOS_BAJOS'
  | 'OTRA';

export interface PlazaPropietario {
  id: number;
  nombre: string;
  correo: string;
}

export interface Plaza {
  id: number;
  propietarioId: number;
  propietario?: PlazaPropietario;
  titulo: string;
  descripcion: string | null;
  direccion: string;
  latitud: number;
  longitud: number;
  garajeId: number;
  modalidadAlquiler: 'HORAS' | 'MENSUAL';
  precioMensual: string | null;
  precioHora: number | null;
  largo: number;
  ancho: number;
  entradaDificil: boolean;
  descripcionEntrada: string | null;
  dificultadesEntrada: DificultadEntrada[];
  tieneCamaras: boolean;
  disponible: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface ActualizarPlazaRequest {
  titulo?: string;
  descripcion?: string | null;
  precioHora?: number;
  precioMensual?: number;
  largo?: number;
  ancho?: number;
  disponible?: boolean;
  tieneCamaras?: boolean;
  entradaDificil?: boolean;
  descripcionEntrada?: string | null;
  dificultadesEntrada?: DificultadEntrada[];
}
