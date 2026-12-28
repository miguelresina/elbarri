// Catálogo de todos los sonidos sintetizados: nombre → generador. Se generan al primer uso.
import * as S from './sintesis.js';
import { CAPAS, PISTAS, EMISORAS, cuna } from './composicion.js';

export const BANCO = {};
/** Nombres que se reproducen en bucle. */
export const BUCLES = new Set();
const bucle = (n, f) => { BANCO[n] = f; BUCLES.add(n); };

for (const t in S.MOTORES) bucle('motor.' + t, () => S.motor(t));
for (const s in S.PASOS) for (let v = 0; v < 3; v++) BANCO[`paso.${s}.${v}`] = () => S.paso(s, v);
bucle('derrape.asfalto', () => S.derrape(false));
bucle('derrape.tierra', () => S.derrape(true));
for (let i = 0; i < 3; i++) BANCO['choque.' + i] = () => S.choque(i);
for (const t in S.MOTORES) BANCO['claxon.' + t] = () => S.claxon(t);
for (const n of ['puerta', 'espray', 'bolillos', 'traca', 'bocinaTren', 'silbido']) BANCO[n] = S[n];
for (let i = 0; i < 3; i++) BANCO['petardo.' + i] = () => S.petardo(i);
BANCO.campana = () => S.campana(330);
bucle('tren', S.tren);
bucle('sirena', S.sirena);
for (const n in S.INTERFAZ) BANCO['ui.' + n] = S.INTERFAZ[n];
for (const n in S.AMBIENTES) bucle('amb.' + n, () => S.AMBIENTES[n]());
for (const n in S.SUCESOS) BANCO['suceso.' + n] = S.SUCESOS[n];
for (const n in CAPAS) bucle('capa.' + n, CAPAS[n]);
for (const n in PISTAS) for (let v = 0; v < 2; v++) bucle(`pista.${n}.${v}`, () => PISTAS[n](v));
EMISORAS.forEach((e, i) => { BANCO['cuna.' + e.id] = () => cuna(i); });
