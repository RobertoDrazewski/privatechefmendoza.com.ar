// Los datos (platos, ingredientes, alérgenos, vinos...) guardan sus textos como [es, en, it, ...].
// Para los idiomas nuevos no se duplican los datos: al pedir arr['pt'] (IDX.pt === 'pt') se busca la traducción
// por el texto en inglés en dataTr.js y, si no existe todavía, se muestra el inglés. Así todo el código que ya
// hacía `arr[IDX[lang]]` funciona igual con los 12 idiomas, también con los platos que se agreguen desde el panel.
import TABLE from './dataTr.js';

export const DATA_LANGS = ['es', 'en', 'it'];
export const EXTRA_LANGS = ['pt', 'de', 'ca', 'ru', 'pl', 'sv', 'no', 'ja', 'zh'];

const g = globalThis;
if (!g.__dataLangs) {
  g.__dataLangs = true;
  for (const l of EXTRA_LANGS) {
    Object.defineProperty(Array.prototype, l, {
      configurable: true,
      enumerable: false,
      // Lista completa de 12 textos (platos y promociones creados desde el panel): el que corresponde al idioma.
      get() {
        if (this.length === 12 && this[3 + EXTRA_LANGS.indexOf(l)]) return this[3 + EXTRA_LANGS.indexOf(l)];
        return (this.length > 1 && TABLE[this[1]]?.[l]) || this[1] || this[0];
      },
    });
  }
}
