// «Sobre»: lo que se escribe en disco y se exporta. Lleva los datos como texto, con su suma CRC-32.
import { porcentajeHistoria } from './esquema.js';
import { migrar, ErrorPartida } from './migraciones.js';

export const FORMATO = 'carretillada-partida';
export const MAX_BYTES = 2_000_000;

const TABLA = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});

export function crc32(texto) {
  let c = 0xffffffff;
  for (const b of new TextEncoder().encode(texto)) c = TABLA[(c ^ b) & 255] ^ (c >>> 8);
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export function resumir(estado, lugar = '') {
  return {
    lugar, porcentaje: porcentajeHistoria(estado),
    jugadoSegundos: Math.round(estado.jugadoSegundos || 0),
    dinero: Math.round((estado.jugador?.dinero?.limpio || 0) + (estado.jugador?.dinero?.sucio || 0)),
    hora: Math.floor(estado.mundo?.hora || 0),
  };
}

export function empaquetar(estado, { seq = 1, fecha = Date.now(), lugar = '' } = {}) {
  const datos = JSON.stringify(estado);
  return JSON.stringify({ formato: FORMATO, version: estado.version, seq, fecha, resumen: resumir(estado, lugar), crc: crc32(datos), datos });
}

/** Comprueba formato y suma. No migra. Lanza ErrorPartida. */
export function abrirSobre(texto) {
  if (typeof texto !== 'string' || !texto.trim()) throw new ErrorPartida('vacia', 'No hay nada que leer.');
  if (texto.length > MAX_BYTES) throw new ErrorPartida('corrupta', 'El archivo es demasiado grande para ser una partida.');
  let s;
  try { s = JSON.parse(texto.trim()); } catch { throw new ErrorPartida('corrupta', 'El texto no es una partida o está incompleto.'); }
  if (s?.formato !== FORMATO || typeof s.datos !== 'string') throw new ErrorPartida('ajena', 'Esto no es una partida de Carretillada.');
  if (crc32(s.datos) !== s.crc) throw new ErrorPartida('corrupta', 'La partida está dañada: no cuadra la suma de comprobación.');
  return s;
}

/** Sobre → estado ya migrado a la versión actual. */
export function desempaquetar(texto, opciones) {
  const sobre = abrirSobre(texto);
  let datos;
  try { datos = JSON.parse(sobre.datos); } catch { throw new ErrorPartida('corrupta', 'Los datos de la partida no se pueden leer.'); }
  return { estado: migrar(datos, opciones), sobre };
}
