// Esquema del estado de partida. Documentado en ../../SISTEMAS.md («Guardado»).
// Regla: añadir un campo con su valor por defecto NO exige subir VERSION (la fusión lo rellena).
// Renombrar, mover o cambiar el significado de un campo sí: VERSION + migración en migraciones.js.

export const VERSION = 1;

export const DISTRITOS = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10'];
export const BANDAS = ['nave', 'silbido', 'pelaos'];
export const MISIONES_HISTORIA = [
  'P1', 'P2', 'P3', 'P4',
  ...Array.from({ length: 10 }, (_, i) => `I-${i + 1}`),
  ...Array.from({ length: 10 }, (_, i) => `II-${i + 1}`),
  ...Array.from({ length: 9 }, (_, i) => `III-${i + 1}`),
];

const porDistrito = valor => Object.fromEntries(DISTRITOS.map(d => [d, valor()]));
const habilidad = () => ({ puntos: 0, nivel: 0 });

/** Estado de una partida nueva. */
export function porDefecto() {
  return {
    version: VERSION,
    creada: 0,
    jugadoSegundos: 0,
    jugador: {
      x: 32, y: 36, rumbo: null, camara: null,
      salud: 100,
      dinero: { limpio: 0, sucio: 0 },
      ropa: { puesta: {}, armario: [] },
      inventario: {},
      habilidades: { conducir: habilidad(), correr: habilidad(), pegar: habilidad(), pirotecnia: habilidad(), labia: habilidad(), sigilo: habilidad() },
      tinta: 0, potra: 0, fama: 0,
      temas: [],
      propiedades: [],
    },
    vehiculos: { actual: null, posiciones: {}, garaje: [] },
    mundo: { hora: 600, dia: 1, estacion: 'verano', evento: null, clima: 'sol', luz: 'dia' },
    radioPatio: porDistrito(() => 0),
    alarma: { campanas: 0 },
    investigacion: { activa: false, valor: 0 },
    control: porDistrito(() => ({ nave: 0, silbido: 0, pelaos: 0, clan: 0 })),
    respeto: {
      personas: {},
      colles: { foc: 0, coixi: 0, pagesia: 0, poligon: 0, urbanizaciones: 0, casaDeLaVila: 0 },
      bandas: { nave: 0, silbido: 0, pelaos: 0 },
    },
    dealing: {
      zulos: {}, encima: [], clientes: {}, corredores: {}, proveedores: {},
      precios: {}, cultivos: {}, blanqueo: {},
    },
    misiones: { activa: null, estados: {}, cadenas: { plazaAzul: 0 } },
    historia: {
      acto: 0,
      deuda: { nave: 0, porron: 0, proximoVencimiento: null },
      desalojoDias: null,
      libreta: 'a_salvo',
      hojaPorron: 'en_libreta',
      kasa: 'pendiente',
      respuestaYuri: null,
      cartasJuicio: [],
      prueba: false,
      final: null,
      banderas: {},
    },
    coleccionables: { bolillos: [], etiquetas: [], pintadas: [], firmas: [], atajos: [], paradas: [], saltos: [] },
    cine: { vistas: [] },
    ajustes: {
      esquemaConduccion: 'botones', zurdo: false, tamBotones: 1, vibracion: true, daltonismo: 'no', textoGrande: false,
      apuntadoAuto: false, frenadaAsistida: false, estabilidad: true, lineaRuta: true, subtitulos: true,
      volumen: { general: 1, musica: 0.8, efectos: 1, voces: 1 },
    },
    sistemas: {},
  };
}

export const esObjeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Completa `datos` con los valores por defecto. Lo que falta o es de otro tipo toma el
 * valor por defecto; las claves que el esquema no conoce (mapas abiertos) se conservan.
 */
export function fusionar(base, datos) {
  if (base === null) return datos === undefined ? null : copiar(datos);
  if (Array.isArray(base)) return copiar(Array.isArray(datos) ? datos : base);
  if (esObjeto(base)) {
    const d = esObjeto(datos) ? datos : {};
    const r = {};
    for (const k of Object.keys(base)) r[k] = fusionar(base[k], Object.hasOwn(d, k) ? d[k] : undefined);
    for (const k of Object.keys(d)) if (!Object.hasOwn(base, k) && k !== '__proto__') r[k] = copiar(d[k]);
    return r;
  }
  if (typeof datos !== typeof base) return base;
  if (typeof datos === 'number' && !Number.isFinite(datos)) return base;
  return datos;
}

export const copiar = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/** Porcentaje de las 33 misiones de historia completadas. */
export function porcentajeHistoria(estado) {
  const e = estado.misiones?.estados || {};
  return Math.round(100 * MISIONES_HISTORIA.filter(id => e[id]?.estado === 'completada').length / MISIONES_HISTORIA.length);
}
