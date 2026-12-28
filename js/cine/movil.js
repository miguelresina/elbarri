// Audios del móvil del juego (docs/06-cinematicas.md §1: la única voz que suena fuera de las cinemáticas):
// las notas de voz de SMAU y la cinta de Nome de BS-4. Reproduce las pistas de un audio una tras otra,
// con su subtítulo, y avisa al terminar. Solo reproduce archivos ya hechos: no genera voces.
//
//   const r = await window.__audioMovil.reproducir('nota-iii1');   // → { id, completo } (null si no existe o hay cinemática)
//   window.__audioMovil.parar();          window.__audioMovil.activo;      // id del que suena, o null
//   await window.__audioMovil.lista();    // [{ id, titulo, mision, tipo, pestana, dur, pistas }]
//
// Los audios y su texto están en audio/voces/movil/manifest.json (lo escribe la conversación de voces):
//   { "<id>": { titulo, mision, tipo: 'nota' | 'cinta', pestana, pistas: [{ clave, quien, texto, idioma, trad: { es }, archivo, dur, fondo }] } }
// `fondo: true` es una voz de fondo (SMAU al teléfono en la cinta): suena más baja y su subtítulo va en cursiva.
// Eventos en window: `movil:audio` con { id, estado: 'inicio' | 'pista' | 'fin', clave, completo }.
import { REPARTO } from './reparto.js';
import { Voz, decodificar } from './voces.js';

const RAIZ = 'audio/voces/movil/';
const PREF = 'carretillada.cine.traduccion';
const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const emitir = detail => dispatchEvent(new CustomEvent('movil:audio', { detail }));

function volumen(fondo) {
  const a = window.__sonido?.ajustes;
  const v = !a ? 1 : a.silencio?.general || a.silencio?.voces ? 0 : (a.volumen?.general ?? 1) * (a.volumen?.voces ?? 1);
  return v * (fondo ? 0.55 : 1);
}

export function crearAudiosMovil(cine) {
  let manifiesto = null, actual = null;
  const leer = () => (manifiesto ||= fetch(RAIZ + 'manifest.json').then(r => (r.ok ? r.json() : {})).catch(() => ({})));

  // Cartela con el subtítulo: cuelga de <body> para verse encima del móvil del juego.
  const titulo = el('small'), quien = el('b'), texto = el('span'), trad = el('em'), barra = el('i');
  const bParar = el('button', { type: 'button', className: 'ui-boton', textContent: '■', ariaLabel: 'Parar el audio' });
  const caja = el('div', { id: 'cine-movil', className: 'ui-aviso', hidden: true }, bParar, titulo, el('p', {}, quien, texto), trad, barra);
  caja.addEventListener('pointerdown', e => e.stopPropagation());
  bParar.addEventListener('click', e => { e.stopPropagation(); api.parar(); });
  document.body.append(caja);

  const pintar = (audio, pista) => {
    const r = REPARTO[pista.quien] || {};
    titulo.textContent = `🎧 ${audio.titulo || 'Audio'}`;
    quien.textContent = r.nombre || pista.quien || '';
    quien.style.color = r.color || '';
    texto.textContent = pista.texto || '';
    texto.style.fontStyle = pista.fondo ? 'italic' : '';
    let traducir = false;
    try { traducir = localStorage.getItem(PREF) === '1'; } catch { /* nada */ }
    trad.textContent = traducir && pista.trad?.es ? pista.trad.es : '';
    trad.hidden = !trad.textContent;
  };

  // Por WebAudio, como las voces de las cinemáticas: un <audio> por pista solo sonaría en la primera, porque
  // las siguientes ya no arrancan dentro del toque (Safari de iPhone exige un gesto por cada play()).
  const sonar = (a, pista) => new Promise(listo => {
    let plazo = null, reloj = null, voz = null, hecho = false;
    const fin = () => { if (hecho) return; hecho = true; clearTimeout(plazo); clearInterval(reloj); voz?.pause(); listo(); };
    // Si el archivo no carga o el navegador no deja sonar, el subtítulo se queda lo que dura la pista.
    const sinAudio = () => { barra.style.width = '0'; plazo ||= setTimeout(fin, (pista.dur || 3) * 1000); };
    a.cortar = fin;
    decodificar(RAIZ + pista.archivo).then(buffer => {
      if (hecho) return;
      voz = new Voz(buffer);
      voz.volume = volumen(pista.fondo);
      voz.onended = fin;
      // El volumen se vuelve a leer mientras suena, por si se cambia o se silencia a media pista.
      reloj = setInterval(() => { const v = volumen(pista.fondo); if (voz.volume !== v) voz.volume = v; barra.style.width = `${Math.min(100, voz.currentTime / voz.duration * 100)}%`; }, 120);
      voz.play().catch(() => { clearInterval(reloj); voz = null; sinAudio(); });
    }, () => { console.warn(`audio del móvil: no se pudo cargar ${RAIZ}${pista.archivo}`); sinAudio(); });
  });

  const api = {
    get activo() { return actual?.id ?? null; },
    async lista() {
      const m = await leer();
      return Object.entries(m).map(([id, a]) => ({ id, ...a, dur: (a.pistas || []).reduce((s, p) => s + (p.dur || 0), 0) }));
    },
    /** Reproduce el audio `id` entero. Devuelve { id, completo } al acabar o al pararlo; null si no existe o hay cinemática. */
    async reproducir(id) {
      const audio = (await leer())[id];
      if (!audio?.pistas?.length || cine.activa) return null;
      api.parar();
      const a = actual = { id, parado: false };
      caja.hidden = false;
      emitir({ id, estado: 'inicio' });
      for (const pista of audio.pistas) {
        if (a.parado) break;
        pintar(audio, pista);
        emitir({ id, estado: 'pista', clave: pista.clave });
        await sonar(a, pista);
        if (!a.parado) await new Promise(r => setTimeout(r, 250));
      }
      if (actual === a) { actual = null; caja.hidden = true; }
      emitir({ id, estado: 'fin', completo: !a.parado });
      return { id, completo: !a.parado };
    },
    parar() {
      if (!actual) return;
      actual.parado = true;
      actual.cortar?.();
    },
  };
  // Una cinemática manda: si empieza, el audio del móvil se corta.
  addEventListener('cine:inicio', () => api.parar());
  return api;
}
