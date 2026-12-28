// Lo que la partida guarda de cada vehículo: tipo, sitio y rumbo y, si no está sano, su daño y si está caído.
// Sin DOM ni Three: se prueba con node (pruebas/pruebas.mjs).
//
// Los campos de daño son opcionales y con valor por defecto (sano, de pie), así que no exigen subir VERSION:
// una partida anterior, que no los trae, deja los vehículos sanos, como estaban entonces.
const redondear = n => Math.round(n * 100) / 100;

/** Entrada de `vehiculos.posiciones` para un vehículo. dano: {dano, golpes, lado, caido} (de fisica.dano(v)), o nada. */
export function volcarVehiculo(v, dano = null) {
  const p = { tipo: v.tipo, x: redondear(v.x), y: redondear(v.y), rumbo: redondear(v.rumbo) };
  const d = leerDano(dano);
  if (d.dano || d.golpes) {
    p.dano = d.dano; p.golpes = redondear(d.golpes);
    if (d.lado) p.lado = d.lado.map(redondear);
  }
  if (d.caido) p.caido = d.caido;
  return p;
}

/** Daño de una entrada guardada, saneado: lo que falte o no tenga sentido vale sano y de pie. */
export function leerDano(p) {
  const o = p && typeof p === 'object' ? p : {};
  const golpes = Number.isFinite(o.golpes) && o.golpes > 0 ? o.golpes : 0;
  const dano = Number.isInteger(o.dano) && o.dano >= 0 && o.dano <= 2 ? o.dano : 0;
  const lado = Array.isArray(o.lado) && o.lado.length === 2 && o.lado.every(Number.isFinite) ? [o.lado[0], o.lado[1]] : null;
  const caido = o.caido === 1 || o.caido === -1 ? o.caido : 0;
  return { dano, golpes, lado, caido };
}
