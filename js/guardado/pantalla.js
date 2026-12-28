// Pantalla de partidas, sobre la pantalla de inicio. Todo el texto va con textContent.
const NOMBRES = { auto: 'Autoguardado', m1: 'Ranura 1', m2: 'Ranura 2', m3: 'Ranura 3', final: 'Antes de la última decisión' };

const CSS = `
#b-partidas { font-size: 14px; font-weight: 700; padding: 8px 26px; border-radius: 30px; border: 2px solid #fffc; background: #0005; color: #fff; cursor: pointer; touch-action: manipulation; }
#aviso-partida { color: #ffd9a0; font-size: 12px; max-width: 520px; }
#partidas { position: fixed; inset: 0; z-index: 15; background: #1b1d24f7; overflow-y: auto; touch-action: pan-y; overscroll-behavior: contain; padding: 14px calc(14px + env(safe-area-inset-right)) 28px calc(14px + env(safe-area-inset-left)); }
#partidas .caja { max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; gap: 8px; }
#partidas header, #partidas .fila, #partidas .barra { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
#partidas header b { flex: 1; font-size: 18px; }
#partidas .fila { background: #ffffff12; border-radius: 10px; padding: 8px 10px; }
#partidas .info { flex: 1; min-width: 180px; font-size: 12px; line-height: 1.4; }
#partidas .info b { display: block; font-size: 13px; }
#partidas button { font: inherit; font-size: 13px; font-weight: 700; color: #fff; background: #ffffff22; border: 0; border-radius: 16px; padding: 8px 13px; cursor: pointer; touch-action: manipulation; }
#partidas button.principal { background: #ffd34d; color: #2a1c05; }
#partidas button.seguro { background: #8a2f2f; }
#partidas textarea { width: 100%; height: 90px; font: 11px monospace; border-radius: 8px; padding: 6px; -webkit-user-select: text; user-select: text; touch-action: auto; }
#partidas p { font-size: 11px; opacity: .8; line-height: 1.5; }
#partidas .msg { font-size: 13px; opacity: 1; color: #ffd9a0; min-height: 1.2em; }
`;

const el = (etiqueta, attrs = {}, ...hijos) => {
  const n = Object.assign(document.createElement(etiqueta), attrs);
  n.append(...hijos.filter(h => h !== null && h !== false));
  return n;
};
const boton = (texto, fn, attrs = {}) => el('button', { type: 'button', textContent: texto, onclick: fn, ...attrs });

const duracion = s => s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`;
const fecha = f => new Date(f).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const describir = (r, f) => `${fecha(f)} · ${r.lugar || '—'} · ${r.porcentaje}% de historia · ${duracion(r.jugadoSegundos)} jugados`;

export function montarPantalla({ gestor, carga, boton: jugar, persistencia, jugando }) {
  document.head.appendChild(el('style', { textContent: CSS }));
  const abrirBoton = boton('Partidas', () => abrir(), { id: 'b-partidas' });
  jugar.after(abrirBoton);

  if (carga.error || carga.danados) {
    abrirBoton.after(el('div', { id: 'aviso-partida', textContent: carga.estado
      ? 'Había una copia dañada: se ha cargado la última que estaba entera.'
      : carga.error?.codigo === 'futura' ? carga.error.message + ' Mientras tanto no se guardará nada.'
      : 'La partida guardada está dañada y no se puede leer. Importa una copia o empieza de nuevo.' }));
  }

  let panel = null;
  const mensaje = el('p', { className: 'msg' });
  const decir = t => { mensaje.textContent = t; };

  /** Botón que pide un segundo toque antes de hacer algo que no se puede deshacer. */
  function seguro(texto, fn, hace = true) {
    if (!hace) return boton(texto, fn);
    let armado = false;
    const b = boton(texto, () => {
      if (!armado) {
        armado = true; b.textContent = '¿Seguro? Toca otra vez'; b.classList.add('seguro');
        setTimeout(() => { armado = false; b.textContent = texto; b.classList.remove('seguro'); }, 3500);
        return;
      }
      fn();
    });
    return b;
  }

  const intentar = fn => async () => { try { await fn(); } catch (e) { decir(e.message || String(e)); } };
  const recargar = () => location.reload();

  function importar(texto) {
    try {
      const r = gestor.revisarImportacion(texto);
      mensaje.textContent = `Partida válida: ${describir(r.resumen, r.fecha)}. Sustituirá a la partida actual. `;
      mensaje.append(seguro('Importar', intentar(async () => { await r.aplicar(); recargar(); })));
    } catch (e) { decir(e.message); }
  }

  async function descargar() {
    const url = URL.createObjectURL(new Blob([await gestor.exportar()], { type: 'application/json' }));
    el('a', { href: url, download: `carretillada-${new Date().toISOString().slice(0, 10)}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    decir('Partida exportada como archivo.');
  }

  async function copiarTexto(zona) {
    zona.value = await gestor.exportar();
    zona.hidden = false;
    zona.select();
    try { await navigator.clipboard.writeText(zona.value); decir('Partida copiada al portapapeles.'); }
    catch { decir('Selecciona el texto y cópialo.'); }
  }

  async function pintar() {
    const ranuras = await gestor.listar();
    const hayActual = !!carga.estado || jugando();
    const zona = el('textarea', { placeholder: 'Pega aquí el texto de una partida', hidden: true, ariaLabel: 'Texto de partida' });
    const archivo = el('input', { type: 'file', accept: '.json,application/json,text/plain', hidden: true });
    archivo.onchange = intentar(async () => {
      const f = archivo.files[0];
      archivo.value = '';
      if (f) importar(f.size > 2_000_000 ? ' '.repeat(2_000_001) : await f.text());
    });

    const filas = ranuras.map(r => {
      const info = el('div', { className: 'info' }, el('b', { textContent: NOMBRES[r.id] }),
        r.resumen ? describir(r.resumen, r.fecha) : r.error ? r.error.message : r.id === 'final' ? 'Se crea sola antes de la decisión final.' : 'Vacía');
      const fila = el('div', { className: 'fila' }, info);
      fila.dataset.ranura = r.id;
      if (r.id === 'auto') {
        if (r.resumen && !jugando()) fila.append(boton('Continuar', () => { cerrar(); jugar.click(); }, { className: 'principal' }));
      } else {
        if (r.resumen) fila.append(seguro('Cargar', intentar(async () => { await gestor.cargarRanura(r.id); recargar(); })));
        if (r.id !== 'final' && hayActual) fila.append(seguro('Guardar aquí', intentar(async () => {
          const g = await gestor.guardar(r.id);
          if (!g.bien.length) throw new Error('No hay sitio: no se ha podido guardar. Exporta la partida.');
          await pintar(); decir(`Guardada en ${NOMBRES[r.id]}.`);
        }), !!r.resumen || !!r.error));
        if (r.resumen || r.error) fila.append(seguro('Borrar', intentar(async () => { await gestor.borrar(r.id); await pintar(); })));
      }
      return fila;
    });

    const enApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const nota = [
      persistencia.concedida ? 'El navegador se ha comprometido a no borrar la partida.' : 'El navegador no garantiza conservar la partida: exporta una copia de vez en cuando.',
      iOS && !enApp ? 'En iPhone, añade el juego a la pantalla de inicio (Compartir → Añadir a pantalla de inicio): si no, Safari puede borrar la partida tras 7 días sin usarlo. Exporta antes: la app de inicio guarda aparte.' : '',
    ].join(' ');

    panel.firstChild.replaceChildren(
      el('header', {}, el('b', { textContent: 'Partidas' }), boton('Cerrar', () => cerrar())),
      mensaje, ...filas,
      el('div', { className: 'barra' },
        boton('Exportar archivo', intentar(descargar)),
        boton('Copiar texto', intentar(() => copiarTexto(zona))),
        boton('Importar archivo', () => archivo.click()),
        boton('Pegar texto', () => { zona.hidden = false; zona.value = ''; zona.focus(); }),
        boton('Leer lo pegado', () => importar(zona.value)),
        seguro('Partida nueva', intentar(async () => { await gestor.partidaNueva(); recargar(); }))),
      zona, archivo, el('p', { textContent: nota }));
  }

  function abrir() {
    if (!panel) {
      panel = el('div', { id: 'partidas' }, el('div', { className: 'caja' }));
      // El juego anula gestos, teclado y menú contextual en todo el documento: aquí sí hacen falta.
      for (const ev of ['touchmove', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart', 'gesturechange', 'keydown', 'keyup', 'pointerdown'])
        panel.addEventListener(ev, e => e.stopPropagation());
    }
    decir('');
    document.body.appendChild(panel);
    pintar().catch(e => { console.error(e); decir(e.message); });
  }
  const cerrar = () => panel?.remove();

  return { abrir, cerrar };
}
