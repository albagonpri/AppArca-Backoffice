import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './es.json';
import ca from './ca.json';
import en from './en.json';

export function idiomaNavegador(valor = globalThis.navigator?.language ?? 'es') {
  const idioma = valor.split('-')[0].toLowerCase();
  return idioma === 'ca' || idioma === 'en' ? idioma : 'es';
}

export const i18n = i18next.createInstance();
void i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, ca: { translation: ca }, en: { translation: en } },
  lng: idiomaNavegador(), fallbackLng: 'es', initAsync: false,
  interpolation: { escapeValue: false, skipOnVariables: true },
});

export const locale = () => i18n.language === 'en' ? 'en-GB' : i18n.language === 'ca' ? 'ca-ES' : 'es-ES';
export const tr = (clave: string, datos: Record<string, unknown> = {}) => i18n.t(clave, datos);
export const formatoDateTimeFormat = (opciones: Intl.DateTimeFormatOptions) => ({
  format: (fecha: Date | number) => new Intl.DateTimeFormat(locale(), opciones).format(fecha),
});
export const formatoNumberFormat = (opciones: Intl.NumberFormatOptions) => ({
  format: (valor: number) => new Intl.NumberFormat(locale(), opciones).format(valor),
});

// Solo se pasan textos del sistema, nunca el contenido libre de mensajes o anuncios.
const codigos = new Map(Object.entries(es.servidor).map(([id, texto]) => [texto, id]));
export function sistema(texto: string, codigo?: string): string {
  const clave = codigo ?? codigos.get(texto);
  if (clave) return tr('servidor.' + clave, { defaultValue: texto });
  const zona = /^(Entrada|Salida)( · .+?: )(.+)$/.exec(texto);
  if (zona) return sistema(zona[1]) + zona[2] + sistema(zona[3]);
  const acceso = /^Entrada difícil(?: \(([^)]+)\))?\.$/.exec(texto);
  if (acceso) {
    const lista = acceso[1]?.split(', ').map(id => tr('dificultades.' + id, { defaultValue: id }));
    return sistema('Entrada difícil') + (lista ? ' (' + lista.join(', ') + ')' : '') + '.';
  }
  const calendario = 'Falta verificar el calendario laboral local.';
  if (texto.startsWith(calendario + ' ')) return sistema(calendario) + ' ' + sistema(texto.slice(calendario.length + 1));
  return texto;
}

export function estadoVisible(valor?: string | null) {
  return valor ? tr('estados.' + valor, { defaultValue: valor }) : '';
}
