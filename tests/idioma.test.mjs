import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const catalogo = idioma => JSON.parse(readFileSync(new URL('../src/presentacion/'+idioma+'.json',import.meta.url)));
const es = catalogo('es');
for (const idioma of ['ca','en']) {
  test('catálogo de administración completo en ' + idioma, () => {
    const destino = catalogo(idioma);
    assert.deepEqual(Object.keys(destino),Object.keys(es));
    for (const [grupo, cadenas] of Object.entries(es)) {
      assert.deepEqual(Object.keys(destino[grupo]),Object.keys(cadenas));
      for (const [id, origen] of Object.entries(cadenas)) {
        const texto = destino[grupo][id];
        const variables = s => s.match(/{{\w+}}/g)?.sort() ?? [];
        assert.ok(texto.trim() && !/▁|<unk>/.test(texto), grupo+'.'+id);
        assert.deepEqual(variables(texto),variables(origen),grupo+'.'+id);
      }
    }
  });
}
