// Reparto: nombre y color de subtítulo y aspecto de cada personaje.
// `plano` es su recortable (js/plano/fichas.js, sprites/<plano>/atlas.*): es lo que se usa. Quien no
// lo tiene (`sinModelo`) sale con el maniquí genérico de bloques; `glb` queda por si algún día hay modelo.

export const REPARTO = {
  trejo: {
    nombre: 'Trejo', color: '#ffd34d', plano: 'trejo', glb: null,
    piel: '#b9805a', pelo: '#1b120d', peinado: 'cresta', perilla: true,
    ropa: '#f1f0ea', rayas: '#7f93c4', letras: '#c9302c', pantalon: '#1f3f96', franja: '#c9302c',
  },
  smau: {
    nombre: 'SMAU', color: '#7fe0ff', plano: 'smau', glb: null,
    escala: 0.9, ancho: 0.9, piel: '#dcab87', pelo: '#3a2a1c', peinado: 'gorra', gorro: '#2b2b30', visera: '#c99a22',
    ropa: '#41414a', cremallera: '#e0b23a', franja: '#c99a22', pantalon: '#37373f',
  },
  porron: {
    nombre: 'El Porró', color: '#c9e59a', plano: 'porron', glb: null,
    escala: 1.08, ancho: 1.3, barriga: true, palillo: true, piel: '#d38a6c', pelo: '#8d8a84', cejas: '#55504a',
    peinado: 'boina', gorro: '#2f3324', ropa: '#5d7048', cuadros: '#6e2b32', pantalon: '#55432f', zapatos: '#5a3f28',
  },
  iaia: {
    nombre: 'La Iaia', color: '#e4b8ff', plano: 'iaia', glb: null,
    escala: 0.87, piel: '#dfb193', pelo: '#c9c7c4', cejas: '#8f8b86', peinado: 'mono', gafas: true,
    ropa: '#3a3140', delantal: '#b7a2cc', falda: '#2c2730', pantalon: '#2c2730', zapatos: '#1f1d22',
  },
  yuri: {
    nombre: 'Yuri', color: '#ffb27a', plano: 'yuri', glb: null,
    ancho: 1.08, piel: '#d6a07d', pelo: '#6b4527', peinado: 'corto', ropa: '#8a5a2e', pantalon: '#3c4636', zapatos: '#4a3524',
  },
  vecina: {
    nombre: 'La del segon', color: '#ffc9c9', sinModelo: true, glb: null,
    escala: 0.93, piel: '#d9a888', pelo: '#7a4a3a', peinado: 'mono', ropa: '#c66a7a', delantal: '#e9d9c0', falda: '#8a4a58', pantalon: '#8a4a58',
  },
  cliente: {
    nombre: 'Chaval', color: '#cfd6e6', plano: 'silbido-tipo', glb: null,
    piel: '#cf9a76', pelo: '#2e1f16', peinado: 'corto', ropa: '#7a2f3a', cremallera: '#d8d8d8', pantalon: '#4a5468',
  },
  // Los que siguen salen siempre con su recortable (sprites/cine/<plano>); el resto de campos solo
  // visten al maniquí de reserva si el atlas no carga.
  nino: { nombre: 'Trejo', color: '#ffd34d', plano: 'nino', escala: 0.75, piel: '#b9805a', pelo: '#1b120d', peinado: 'cresta', ropa: '#23263a', pantalon: '#6a6a70' },
  robocop: { nombre: 'Robocop', color: '#9db7ff', plano: 'robocop', ancho: 1.15, piel: '#d9a37c', pelo: '#3b2a1e', peinado: 'corto', ropa: '#1f2c52', pantalon: '#1b2440' },
  kcho: { nombre: 'Kcho', color: '#d9d9d9', plano: 'kcho', piel: '#e0b090', pelo: '#e0b090', peinado: 'corto', ropa: '#1b1b1f', pantalon: '#1b1b1f' },
  brian: { nombre: 'Brian', color: '#9fd0f0', plano: 'brian', piel: '#d9a37c', pelo: '#5a3a22', peinado: 'gorra', gorro: '#2b2b30', ropa: '#8fb2d6', pantalon: '#8fb2d6' },
  nome: { nombre: 'Nome', color: '#ff9fd0', plano: 'nome', escala: 0.95, piel: '#e6b48f', pelo: '#3a2a22', peinado: 'corto', ropa: '#f0e8d8', pantalon: '#f0e8d8' },
  bigs: { nombre: 'Big S', color: '#b8a8ff', plano: 'bigs', escala: 1.06, ancho: 1.35, barriga: true, piel: '#d9a37c', pelo: '#2e1f16', peinado: 'gorra', gorro: '#222226', ropa: '#8d8a94', pantalon: '#3a3a42' },
  capataz: { nombre: 'El capataz', color: '#ffe066', plano: 'capataz', escala: 1.05, ancho: 1.4, piel: '#c98f6a', pelo: '#8d8a84', peinado: 'corto', ropa: '#f2c81e', pantalon: '#26365c' },
  nabil: { nombre: 'Nabil', color: '#7fe08a', plano: 'nabil', ancho: 0.85, piel: '#a8744e', pelo: '#15110e', peinado: 'corto', ropa: '#17171a', pantalon: '#b8b8be' },
  roberto: { nombre: 'Roberto', color: '#ffb066', plano: 'roberto', piel: '#d9a37c', pelo: '#b08c6a', peinado: 'corto', ropa: '#f2f2f2', pantalon: '#f2f2f2' },
  juampi: { nombre: 'Juampi', color: '#c9a0ff', plano: 'juampi', escala: 0.98, ancho: 1.15, piel: '#d9a37c', pelo: '#b59a70', peinado: 'corto', ropa: '#f2f2f2', pantalon: '#f2f2f2' },
  melavo: { nombre: 'Jony Melavo', color: '#6f9bff', plano: 'jony-melavo', piel: '#c98f5a', pelo: '#15110e', peinado: 'corto', ropa: '#f2f2f2', pantalon: '#f2f2f2' },
  macario: { nombre: 'El Macario', color: '#ff8f8f', plano: 'macario', ancho: 0.9, piel: '#e3b79a', pelo: '#3a2a22', peinado: 'gorra', gorro: '#b03030', ropa: '#d8d2c2', pantalon: '#77736e' },
  frammy: { nombre: 'El Frammy', color: '#ffe9a8', plano: 'frammy', ancho: 0.9, piel: '#a8744e', pelo: '#15110e', peinado: 'corto', ropa: '#f2f2f2', pantalon: '#8a8680' },
  gamba: { nombre: 'El Gamba', color: '#ff9c80', plano: 'gamba', ancho: 1.5, piel: '#d9705a', pelo: '#d9705a', peinado: 'corto', ropa: '#f2f2f2', pantalon: '#17171a' },
  lobo: { nombre: 'El Lobo', color: '#c0c6d0', plano: 'lobo', escala: 1.04, piel: '#d9a37c', pelo: '#3b2a1e', peinado: 'corto', ropa: '#6d7078', pantalon: '#f2f2f2' },
  chofer: { nombre: 'Un chófer de la nave', color: '#ffe066', plano: 'nave-tipo', piel: '#d9a37c', pelo: '#222', peinado: 'gorra', gorro: '#222', ropa: '#f2c81e', pantalon: '#26365c' },
  silbador: { nombre: 'Uno del silbido', color: '#7fe08a', plano: 'silbido-tipo', piel: '#a8744e', pelo: '#15110e', peinado: 'gorra', gorro: '#15110e', ropa: '#17171a', pantalon: '#17171a' },
  // Vecinos genéricos (láminas de personajes/referencias/laminas/npc/, atlas en sprites/<plano>/). `vecino` es quien
  // habla por todos; el desconocido del banco es el chico joven.
  vecino: { nombre: 'Vecinos', color: '#f0e0c0', plano: 'vecino-mayor', soloJuego: true, piel: '#e3b79a', pelo: '#bdbdbd', peinado: 'gorra', gorro: '#6b4a33', ropa: '#5a3d2b', pantalon: '#4a3628' },
  vecinaMayor: { nombre: 'Una vecina', color: '#f0e0c0', plano: 'vecina-mayor', soloJuego: true, piel: '#e3b79a', pelo: '#9a96a0', peinado: 'mono', ropa: '#7a2f3a', falda: '#3a2a2a', pantalon: '#3a2a2a' },
  vecinaPanuelo: { nombre: 'Una vecina', color: '#f0e0c0', plano: 'vecina', soloJuego: true, piel: '#d9a37c', pelo: '#c9ad85', peinado: 'corto', ropa: '#3f4a2e', pantalon: '#3c5078' },
  obrero: { nombre: 'Un vecino', color: '#f0e0c0', plano: 'obrero', soloJuego: true, piel: '#e3b79a', pelo: '#6b4527', peinado: 'corto', ropa: '#3c4a78', pantalon: '#3c4a78' },
  chica: { nombre: 'Una chica', color: '#f0e0c0', plano: 'chica', soloJuego: true, piel: '#e3b79a', pelo: '#c8648c', peinado: 'corto', ropa: '#e8b830', pantalon: '#26262a' },
  desconocido: { nombre: 'Un chaval', color: '#cfd6e6', plano: 'chico', soloJuego: true, piel: '#8a5a3c', pelo: '#1c1612', peinado: 'corto', ropa: '#b8343a', pantalon: '#6a6a6e' },
  // Sin lámina: los Mossos salen con el maniquí.
  agente: { nombre: 'Mosso', color: '#9db7ff', sinModelo: true, glb: null, piel: '#d9a37c', pelo: '#2e1f16', peinado: 'gorra', gorro: '#16203a', visera: '#16203a', ropa: '#1c2a55', pantalon: '#16203a', zapatos: '#111' },
  generico: {
    nombre: '?', color: '#ffffff', sinModelo: true, glb: null,
    pelo: '#3b2a1e', peinado: 'corto', ropa: '#6d7a88', pantalon: '#3a3f4a',
  },
};
