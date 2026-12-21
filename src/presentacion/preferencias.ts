import { useSyncExternalStore } from 'react';
import { i18n, idiomaNavegador } from './idioma';

export const tamanosTexto = {
  EXTRA_PEQUENO: 0.75,
  PEQUENO: 0.85,
  NORMAL: 1,
  GRANDE: 1.15,
  EXTRA_GRANDE: 1.30,
} as const;

export interface Preferencias {
  tema: 'SISTEMA' | 'CLARO' | 'OSCURO';
  idioma: 'ES' | 'CA' | 'EN' | null;
  altoContraste: boolean;
  modoConcentracion: boolean;
  lecturaBionica: boolean;
  tamanoTexto: keyof typeof tamanosTexto;
}

export const inicial: Preferencias = {
  tema: 'SISTEMA', idioma: null, altoContraste: false,
  modoConcentracion: false, lecturaBionica: false, tamanoTexto: 'NORMAL',
};
const clave = 'apparca_admin_token';
const consulta = matchMedia('(prefers-color-scheme: dark)');
const suscriptores = new Set<() => void>();
let cuenta: string | null = null;
let revision = 0;
let guardando = false;
let pendientes: Partial<Preferencias> = {};
let vista = { preferencias: inicial, oscuro: consulta.matches, error: false, cargando: false };

function publicar(preferencias: Preferencias, error = false, cargando = false) {
  const oscuro = preferencias.tema === 'SISTEMA' ? consulta.matches : preferencias.tema === 'OSCURO';
  const idioma = preferencias.idioma?.toLowerCase() ?? idiomaNavegador();
  const raiz = document.documentElement;
  raiz.lang = idioma;
  raiz.dataset.tema = oscuro ? 'oscuro' : 'claro';
  raiz.dataset.contraste = String(preferencias.altoContraste);
  raiz.dataset.concentracion = String(preferencias.modoConcentracion);
  raiz.dataset.texto = preferencias.tamanoTexto;
  vista = { preferencias, oscuro, error, cargando };
  if (i18n.language !== idioma) void i18n.changeLanguage(idioma);
  suscriptores.forEach(fn => fn());
}

function suscribir(fn: () => void) {
  suscriptores.add(fn);
  return () => { suscriptores.delete(fn); };
}
export function usePreferencias() {
  return useSyncExternalStore(suscribir, () => vista);
}

// La caché solo anticipa la pintura. Nunca se usa el contenido del JWT para autorizar.
function cache(token: string) {
  try {
    const id = JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub;
    if (Number.isInteger(id)) return clave + ':presentacion:' + id;
  } catch { /* Sin identificador, no se reutiliza ninguna preferencia. */ }
}
async function solicitar(token: string, cambios?: Partial<Preferencias>): Promise<Preferencias> {
  const api = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const r = await fetch(api + '/usuarios/mi-perfil/preferencias', {
    method: cambios ? 'PATCH' : 'GET',
    headers: { Authorization: 'Bearer ' + token, ...(cambios && { 'Content-Type': 'application/json' }) },
    body: cambios && JSON.stringify(cambios), cache: 'no-store',
  });
  if (!r.ok) throw new Error(String(r.status));
  const datos = await r.json();
  if (!datos.tema || !datos.tamanoTexto) throw new Error('Preferencias');
  return datos;
}

function recordar(token: string, datos: Preferencias) {
  const k = cache(token);
  try { if (k) localStorage.setItem(k, JSON.stringify(datos)); } catch { /* Caché opcional */ }
}

export async function sincronizar(forzar = false) {
  const token = localStorage.getItem(clave);
  if (token === cuenta && (!forzar || guardando || vista.cargando)) return;
  const turno = ++revision;
  if (token !== cuenta) {
    cuenta = token;
    guardando = false;
    pendientes = {};
    let valores = inicial;
    try {
      const k = token && cache(token);
      if (k) valores = JSON.parse(localStorage.getItem(k) || 'null') || inicial;
    } catch { /* Sin caché */ }
    publicar(valores, false, !!token);
  }
  if (!token) return;
  try {
    const datos = await solicitar(token);
    if (turno !== revision) return;
    recordar(token, datos);
    publicar(datos);
  } catch {
    if (turno === revision) publicar(vista.preferencias, true);
  }
}

// Una sola escritura en vuelo. Acumula campos nuevos sin perder cambios rápidos.
export async function cambiar(cambios: Partial<Preferencias>) {
  if (!cuenta || localStorage.getItem(clave) !== cuenta) return sincronizar();
  pendientes = { ...pendientes, ...cambios };
  publicar({ ...vista.preferencias, ...cambios });
  if (guardando) return;
  guardando = true;
  const turno = ++revision;
  const token = cuenta;
  while (Object.keys(pendientes).length) {
    const envio = pendientes;
    pendientes = {};
    try {
      const datos = await solicitar(token, envio);
      if (turno !== revision) return;
      recordar(token, datos);
      publicar({ ...datos, ...pendientes });
    } catch {
      if (turno !== revision) return;
      pendientes = { ...envio, ...pendientes };
      publicar(vista.preferencias, true);
      break;
    }
  }
  guardando = false;
}
export function reintentar() {
  return Object.keys(pendientes).length ? cambiar({}) : sincronizar(true);
}

export function iniciar() {
  publicar(inicial);
  void sincronizar(true);
  consulta.addEventListener('change', () => publicar(vista.preferencias, vista.error, vista.cargando));
  window.addEventListener('languagechange', () => publicar(vista.preferencias, vista.error, vista.cargando));
  window.addEventListener('apparca_auth_change', () => void sincronizar());
  window.addEventListener('storage', e => {
    if (!e.key || e.key === clave) void sincronizar();
  });
  window.addEventListener('focus', () => {
    if (!Object.keys(pendientes).length) void sincronizar(true);
  });
}
