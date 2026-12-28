// Distritos para el rótulo. Coordenadas del mapa en metros (x=este, y=norte).
// Se evalúan en orden: gana la primera regla que se cumple. Editar libremente.
const cerca = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) < r;

export const DISTRITOS = [
  { nombre: 'La Gornal', test: (x, y) => cerca(x, y, -1038, -1655, 380) },
  { nombre: 'Banyeres', test: (x, y) => cerca(x, y, -1910, 1226, 520) },
  { nombre: 'Els Polígons', test: (x, y, c) => c.enIndustrial },
  { nombre: 'La Nacional', test: (x, y, c) => c.distN340 < 45 },
  { nombre: 'Nucli Antic', test: (x, y) => cerca(x, y, 0, 0, 220) },
  { nombre: "L'Estació", test: (x, y) => cerca(x, y, -310, 617, 300) },
  { nombre: "L'Eixample", test: (x, y) => x < -100 && x > -800 && y > -520 && y < 420 },
  { nombre: 'Les Vinyes', test: () => true },
];

export function distritoEn(x, y, ctx) {
  return DISTRITOS.find(d => d.test(x, y, ctx)).nombre;
}
