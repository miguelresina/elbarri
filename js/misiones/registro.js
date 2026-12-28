// Registro de las 33 misiones de historia (misiones/00-campana.md). El orden es el de la campaña y
// los códigos son los del guardado (guardado/esquema.js, MISIONES_HISTORIA).
//
// Añadir una misión = escribir su archivo en datos/ y poner aquí `archivo: 'datos/<archivo>.js'`.
// Mientras no tenga archivo está «pendiente»: el motor no la ofrece y la campaña se para ahí.
// `requiere`: misiones que deben estar completadas; por defecto, la anterior de la lista.

const m = (id, titulo, acto, quien, verbo, donde, mas = {}) => ({ id, titulo, acto, quien, verbo, donde, ...mas });

const LISTA = [
  // Prólogo — «El de fuera»
  m('P1', 'El banco', 0, 'Brian', 'andar, rimar, pintar', 'Plaça de la Badalota', { archivo: 'datos/p1-el-banco.js', requiere: [] }),
  m('P2', 'El favor', 0, 'SMAU', 'conducir, huir', 'Casco → Lemuria', { archivo: 'datos/p2-el-favor.js' }),
  m('P3', 'Papel del juzgado', 0, 'Big S', 'andar, convencer', 'Lemuria, La Plaza Azul', { archivo: 'datos/p3-papel-del-juzgado.js' }),
  m('P4', 'La primera bolsa', 0, 'El Porró, la Iaia', 'vender', 'Masía → banco de la plaza', { archivo: 'datos/p4-la-primera-bolsa.js' }),
  // Acto I — «La esquina»
  m('I-1', 'Lecciones de payés', 1, 'El Porró', 'conducir, colarse', 'Masía, viñas', { archivo: 'datos/i01-lecciones-de-payes.js' }),
  m('I-2', 'Sfie al volante', 1, 'Yuri', 'huir', 'Caminos de viña', { archivo: 'datos/i02-sfie-al-volante.js' }),
  m('I-3', 'Les del Coixí', 1, 'La Iaia', 'convencer', 'Portales del Carrer Major', { archivo: 'datos/i03-les-del-coixi.js' }),
  m('I-4', 'Coche patrulla', 1, 'Robocop', 'colarse, huir', 'Lemuria', { archivo: 'datos/i04-coche-patrulla.js' }),
  m('I-5', 'La Plaza Azul', 1, 'Big S', 'golpe pequeño', 'Casco, polígono', { archivo: 'datos/i05-la-plaza-azul.js' }),
  m('I-6', 'Mala Cosecha', 1, 'Kcho, Brian', 'rimar', 'Estudio', { archivo: 'datos/i06-mala-cosecha.js' }),
  m('I-7', 'El peaje', 1, 'SMAU, capataz de la nave', 'conducir', 'La Nacional', { archivo: 'datos/i07-el-peaje.js' }),
  m('I-8', 'El silbido', 1, 'Nabil', 'vender, convencer', 'Estación, antiguo campo', { archivo: 'datos/i08-el-silbido.js' }),
  m('I-9', 'Los colores de Nome', 1, 'Nome', 'pintar, colarse', 'Muro de las vías', { archivo: 'datos/i09-los-colores-de-nome.js' }),
  m('I-10', 'Carretillada', 1, 'Todo el Clan', 'vender, rimar, huir', 'Casco en Festa Major', { archivo: 'datos/i10-carretillada.js' }),
  // Acto II — «El Clan»
  m('II-1', 'Corredores', 2, 'Nabil', 'convencer', 'Estación, ensanche', { archivo: 'datos/ii01-corredores.js' }),
  m('II-2', 'Vendimia', 2, 'Yuri, El Porró', 'conducir', 'Viñas → cooperativa', { archivo: 'datos/ii02-vendimia.js' }),
  m('II-3', 'Rave en la cantera', 2, 'Macario y Frammy', 'colarse, vender', 'La Pedrera', { archivo: 'datos/ii03-rave-en-la-cantera.js' }),
  m('II-4', 'Porte perdido', 2, 'Capataz de la nave', 'conducir, huir', 'Nacional, polígono', { archivo: 'datos/ii04-porte-perdido.js' }),
  m('II-5', 'El cebo', 2, 'Los de la nave', 'huir', 'Rotonda este', { archivo: 'datos/ii05-el-cebo.js' }),
  m('II-6', 'El día del desalojo', 2, 'Big S, el Clan', 'defender, convencer', 'Lemuria, juzgado', { archivo: 'datos/ii06-el-dia-del-desalojo.js' }),
  m('II-7', 'Maqueta', 2, 'Big S, Kcho', 'golpe, rimar', 'La Plaza Azul', { archivo: 'datos/ii07-maqueta.js' }),
  m('II-8', 'La libreta', 2, 'SMAU', 'huir, colarse', 'Casco, club cerrado', { archivo: 'datos/ii08-la-libreta.js' }),
  m('II-9', 'Chivatazo', 2, 'El Porró', 'conducir, huir', 'Masía', { archivo: 'datos/ii09-chivatazo.js' }),
  m('II-10', 'Hermanos', 2, 'Roberto y Juampi', 'defender, huir', 'La Gornal', { archivo: 'datos/ii10-hermanos.js' }),
  // Acto III — «El trono o la puerta»
  m('III-1', 'Herencia', 3, 'Yuri', 'conducir, defender', 'Masía del Porró', { archivo: 'datos/iii01-herencia.js' }),
  m('III-2', 'Uno a uno', 3, 'Nome, la Iaia', 'defender', 'Casco, vías', { archivo: 'datos/iii02-uno-a-uno.js' }),
  m('III-3', 'La Cristallera', 3, 'El Clan', 'golpe grande', 'La Cristallera', { archivo: 'datos/iii03-la-cristallera.js' }),
  m('III-4', 'Guerra a puños', 3, 'Nabil', 'convencer, defender', 'Estación ↔ La Gornal', { archivo: 'datos/iii04-guerra-a-punos.js' }),
  m('III-5', 'La oferta', 3, 'Kcho', 'convencer', 'Fuera del pueblo, en tren', { archivo: 'datos/iii05-la-oferta.js' }),
  m('III-6', 'Tieso', 3, 'Robocop', 'huir, pintar', 'Casco en la Festa Major', { archivo: 'datos/iii06-tieso.js' }),
  m('III-7', 'El micro dorado', 3, 'SMAU', 'colarse, rimar', 'Club de la nacional', { archivo: 'datos/iii07-el-micro-dorado.js' }),
  m('III-8', 'Última vuelta', 3, 'SMAU', 'conducir, huir', 'Nacional → vías', { archivo: 'datos/iii08-ultima-vuelta.js' }),
  m('III-9', 'El juicio', 3, 'Big S', 'convencer', 'Juzgado', { archivo: 'datos/iii09-el-juicio.js' }),
];

LISTA.forEach((r, i) => {
  r.requiere ??= i ? [LISTA[i - 1].id] : [];
  r.hecha = !!r.archivo;   // «hecha» = programada; lo demás, pendiente
});

export const ACTOS = ['Prólogo · El de fuera', 'Acto I · La esquina', 'Acto II · El Clan', 'Acto III · El trono o la puerta'];

export const REGISTRO = {
  lista: LISTA,
  porId: id => LISTA.find(r => r.id === id) || null,
  programadas: () => LISTA.filter(r => r.archivo),
  pendientes: () => LISTA.filter(r => !r.archivo),
  /** Primera misión sin completar, esté o no programada. `estadoDe(id)` lo da la partida. */
  siguiente: estadoDe => LISTA.find(r => estadoDe(r.id) !== 'completada') || null,
};

/** Nombres para los bocadillos (el identificador interno de «el Porró» sigue siendo `porron`). */
export const NOMBRES = {
  trejo: 'Trejo', brian: 'Brian', smau: 'SMAU', robocop: 'Robocop', bigs: 'Big S', yuri: 'Yuri', nome: 'Nome',
  porron: 'El Porró', iaia: 'La Iaia', capataz: 'El capataz', kcho: 'Kcho', nabil: 'Nabil',
};
