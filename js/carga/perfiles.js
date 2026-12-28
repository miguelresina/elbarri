// Perfiles de calidad. Distancias en metros desde la cámara; cada nivel releva al anterior.
// No depende de Three ni del DOM al importarse.

export const PERFILES = {
  bajo: {
    completo: 90,       // fachada completa (muros, vanos, cubiertas)
    detalle: 45,        // relieves: balcones, losas, molduras, toldos, chimeneas
    plano: 220,         // fachada plana con el mismo atlas; más allá, volúmenes de color medio
    suelo: 140,         // calles, aceras y raíles en relieve (más lejos, pintados en el terreno)
    mobiliario: 70,     // farolas, bancos, terrazas, coches aparcados
    arboles: 80, arbolesLejos: 280, densidadArboles: 0.7, densidadArbolesLejos: 0.4,
    cepas: 400, radioCepas: 35,
    terreno: [170, 800], // hasta aquí malla de 10 m y de 20 m; después, de 40 m
    peatones: 10, coches: 6,
    sombras: false, dprMax: 1, dprMin: 0.6, atlas: 128, texSuelo: 1024,
    adornos: false, nubes: false, grano: 0,   // mejora gráfica: sin nubes ni grano de detalle (y sin bordes suavizados, ver principal.js)
    presupuestoMs: 3, techoMB: 60,
  },
  medio: {
    // Fachada completa a 110 m y relieves a 70 m (eran 120 y 80): de 9 a 24 mil triángulos menos en las calles
    // más cargadas del casco, que rozaban o pasaban los 300 mil del presupuesto.
    completo: 110, detalle: 70, plano: 300, suelo: 220, mobiliario: 120,
    arboles: 140, arbolesLejos: 460, densidadArboles: 1, densidadArbolesLejos: 0.6,
    cepas: 700, radioCepas: 46,
    terreno: [260, 1000],
    peatones: 16, coches: 10,
    sombras: false, dprMax: 1.5, dprMin: 0.7, atlas: 256, texSuelo: 2048,
    adornos: false, nubes: true, grano: 1,
    presupuestoMs: 4, techoMB: 100,
  },
  alto: {
    completo: 380, detalle: 380, plano: 900, suelo: 600, mobiliario: 300,
    arboles: 260, arbolesLejos: 800, densidadArboles: 1, densidadArbolesLejos: 1,
    cepas: 1400, radioCepas: 65,
    terreno: [640, 1400],
    peatones: 24, coches: 14,
    sombras: true, dprMax: 2, dprMin: 1, atlas: 256, texSuelo: 2048,
    adornos: true, nubes: true, grano: 1,   // adornos: jardineras y toldos de fachada (añaden caras: solo aquí)
    presupuestoMs: 5, techoMB: 220,
  },
};
export const NOMBRES = ['bajo', 'medio', 'alto'];
/** Ancho de la franja en la que un nivel se funde con el siguiente (fracción de la distancia). */
export const FRANJA = 0.14;
const CLAVE = 'carretillada.calidad';

const guardado = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };

export const esMovil = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/**
 * Perfil con el que se arranca. Orden: ?perfil=, elección guardada a mano, y si no, estimación:
 * tipo de dispositivo, memoria, núcleos y lo que tardó en prepararse el mapa (medida real de CPU).
 * Devuelve { nombre, origen: 'url' | 'manual' | 'auto', motivo }.
 */
export function elegirPerfil(parametros, msMapa = 0) {
  const p = parametros && parametros.get('perfil');
  if (NOMBRES.includes(p)) return { nombre: p, origen: 'url', motivo: '?perfil=' + p };
  const g = guardado();
  if (NOMBRES.includes(g)) return { nombre: g, origen: 'manual', motivo: 'elegido a mano' };
  const movil = esMovil();
  const memoria = navigator.deviceMemory || (movil ? 4 : 8), nucleos = navigator.hardwareConcurrency || 4;
  // Preparar el mapa cuesta unos 50 ms en un portátil reciente y unos 250 ms en un móvil medio.
  let nombre;
  if (msMapa > 420 || memoria <= 2 || nucleos <= 2) nombre = 'bajo';
  else if (movil || msMapa > 150 || memoria <= 4) nombre = 'medio';
  else nombre = 'alto';
  return { nombre, origen: 'auto', motivo: `${movil ? 'táctil' : 'escritorio'}, ${memoria} GB, ${nucleos} núcleos, mapa en ${Math.round(msMapa)} ms` };
}

export function recordarPerfil(nombre) {
  try { NOMBRES.includes(nombre) ? localStorage.setItem(CLAVE, nombre) : localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
}

/** Estado compartido: el perfil vigente. Los módulos del mundo leen de aquí. */
export const calidad = {
  nombre: 'medio', origen: 'auto', motivo: '', perfil: PERFILES.medio, msMapa: 0,
  poner(nombre, origen = this.origen, motivo = this.motivo) {
    this.nombre = nombre; this.origen = origen; this.motivo = motivo; this.perfil = PERFILES[nombre];
  },
};
