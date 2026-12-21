export function longitudResaltada(n: number) {
  return n <= 3 ? 1 : n <= 5 ? 2 : n <= 8 ? 3 : n <= 12 ? 4 : Math.round(n * .4);
}
const segmentador = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

// Conserva las uniones catalanas. Nunca se segmentan símbolos ni números como palabras.
const tokens = /(?:https?:\/\/|www\.)\S+|\S+@\S+|\b(?:\d{4}[- ]?[A-Z]{3}|[A-Z]{1,2}[- ]?\d{4}[- ]?[A-Z]{1,2})\b|[\p{L}\p{M}\d_]+(?:[’'·-][\p{L}\p{M}\d_]+)*/gu;
export function dividir(texto: string, contar = longitudResaltada, usarIntl = true) {
  const partes: { inicio: string; resto: string }[] = [];
  let desde = 0;
  for (const m of texto.matchAll(tokens)) {
    const palabra = m[0];
    if (/[\d_@]|^https?:|^www\./u.test(palabra)) continue;
    const letras = usarIntl && segmentador
      ? Array.from(segmentador.segment(palabra), s => s.segment)
      : palabra.match(/\P{M}\p{M}*|\p{M}+/gu) ?? [];
    const corte = letras.slice(0, contar(letras.length)).join('').length;
    if (m.index > desde) partes.push({ inicio: '', resto: texto.slice(desde, m.index) });
    partes.push({ inicio: palabra.slice(0,corte), resto: palabra.slice(corte) });
    desde = m.index + palabra.length;
  }
  if (desde < texto.length) partes.push({ inicio: '', resto: texto.slice(desde) });
  return partes;
}
