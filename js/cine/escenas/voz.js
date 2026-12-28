// Clave de voz de cada línea hablada: `<escena>/<n>`, con n = número de línea dentro de la escena
// (desde 1, contando todos los bloques, también los de otras variantes). Es el archivo que espera
// cine/voces.js: audio/voces/<escena>/<n>.mp3 (u .ogg), apuntado en audio/voces/manifest.json.
// Uso en una escena:  const d = dialogo('inicio');  …  lineas: [d('iaia', 'Texto', { idioma: 'ca', trad: { es: '…' } })]
// Las líneas hay que escribirlas con `d` en el mismo orden en que salen en el archivo.
export function dialogo(escena) {
  let n = 0;
  return (quien, texto, extra = {}) => ({ quien, texto, clave: `${escena}/${++n}`, ...extra });
}
