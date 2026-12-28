// Actividades libres: sitios con botón que están en el mundo fuera de las misiones (y también durante
// ellas), cuando se cumple su condición. Formato: { id, en, radio, boton, si, minijuego: { juego, datos },
// hacer, ayuda }. Cada una se hace una sola vez (queda la bandera `act.<id>`).
//
// FIRMAS DEL CLAN EN LA NACIONAL — el camino al final «Reinar».
// El guion pide D1 ≥ 60 y D4 ≥ 50 de cuota del Clan y dice que las misiones dan 45 en D4 y «el resto, con
// actividad libre» (CANON §1, detalle 8; territorio.md: «por libre, con el Clan», tope de +15 por distrito y
// día). Como el control por libre no existía, se abre aquí la forma más simple: tras tomar el club (III-7),
// tres muros junto a la rotonda este se pueden firmar; cada firma da +5 al Clan en D4 (45 → 50, 55, 60).
// Las tres caben en el tope de un día. Cifras provisionales, como todas.
const TRAS_EL_CLUB = { mision: 'III-7', es: 'completada' };
const firma = (n, x, y) => ({
  id: `firma-nacional-${n}`, en: [x, y], radio: 3.2, boton: 'Firmar', si: TRAS_EL_CLUB,
  minijuego: { juego: 'pintar', datos: { titulo: 'Firma del Clan', nota: 'Mantén el dedo y pasa por los puntos, en orden.', firma: 'CLAN' } },
  hacer: [['control', { distrito: 'D4', banda: 'clan', delta: 5 }], ['coleccionar', { tipo: 'firmas', id: { id: `nacional-${n}`, x, y } }]],
  ayuda: `Firma del Clan en La Nacional (${n} de 3): +5 de control del Clan en el distrito del club.`,
});

export default [firma(1, 250, 66), firma(2, 290, 98), firma(3, 258, 114)];
