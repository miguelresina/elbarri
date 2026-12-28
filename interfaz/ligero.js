// Pantalla de juego ligera: el nombre de la calle se enseña al cambiar y a los pocos segundos se va.
const lugar = document.getElementById('lugar'), calle = document.getElementById('calle');
if (lugar && calle) {
  let ultima = '', reloj = 0;
  const anunciar = () => {
    if (calle.textContent === ultima) return; // el HUD reescribe el mismo nombre varias veces por segundo
    ultima = calle.textContent;
    lugar.classList.remove('ui-reposo');
    clearTimeout(reloj);
    reloj = setTimeout(() => lugar.classList.add('ui-reposo'), 4000);
  };
  new MutationObserver(anunciar).observe(calle, { childList: true, characterData: true, subtree: true });
  anunciar();
}

// Reloj: la hora del pueblo, bajo el minimapa (los negocios tienen horario).
const reloj = Object.assign(document.createElement('div'), { id: 'ui-hora', hidden: true });
document.body.appendChild(reloj);
setInterval(() => {
  const hora = window.__juego?.guardado?.partida?.estado?.mundo?.hora;
  const inicio = document.getElementById('inicio');
  reloj.hidden = hora === undefined || !!(inicio && !inicio.hidden);
  if (reloj.hidden) return;
  const texto = `${Math.floor(hora / 60)}:${String(Math.floor(hora % 60)).padStart(2, '0')}`;
  if (reloj.textContent !== texto) reloj.textContent = texto;
}, 500);
