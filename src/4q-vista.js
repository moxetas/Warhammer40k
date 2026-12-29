// ---- Qué tapa cada pieza, y quién ve a la unidad elegida. Colores del mazo oficial: verde, denso; amarillo, ligero
// Denso: no deja ver a través. Ligero: se ve por encima, con cobertura. Zona (borde blanco a rayas): no se ve a través de ella si nadie de los dos está dentro
const COLT = { d: '#2fe07a', l: '#ffd21f', z: 'rgba(255,255,255,.85)' };
// Los muros de las ruinas de los mapas sencillos, en el sitio donde se dibujan: x, y, ancho, alto dentro de su zona
const murosT = ({ w, h }) => [[0, 0, w, .5], [0, 0, .5, h * .85], [w - .5, 0, .5, h * .35], [w * .55, h - .5, w * .3, .5]], PIZ = new Map();
const piezasT = () => {
  const b = S.bat, x = mapB(b); if (x) return x.R; const k = [b.me.t, ...tamM(b)].join(); if (!PIZ.has(k)) PIZ.set(k, terrM(b.me.t, ...tamM(b)).filter(q => q.k === 'd').flatMap(q => murosT(q).map(([x, y, w, h]) => { const [X, Y] = q.i % 2 ? [q.x + q.w - x - w, q.y + q.h - y - h] : [q.x + x, q.y + y]; return { k: 'd', ...cajaP([[X, Y], [X + w, Y], [X + w, Y + h], [X, Y + h]]) }; }))); return PIZ.get(k);
};
// Lo que se interpone entre dos miniaturas: L, lo que no deja ver; B, lo bajo, que solo da cobertura. No cuenta la zona que pisa cada una
function entreT(T, a, b) { const fu = q => !dentroT(q, a) && !dentroT(q, b), R = piezasT().filter(q => !dentroC(q, a) && !dentroC(q, b)), hue = S.bat.gi === 1; return { L: [...T.filter(q => q.te !== 'n' && fu(q)), ...hue ? [] : R.filter(q => q.k === 'd')], B: hue ? R : R.filter(q => q.k !== 'd') }; }
// Las unidades rivales que hay en la mesa: ve (la ve), cob (con cobertura) y de dónde a dónde. D: dónde están las miniaturas, si se está arrastrando
function veoM(i, D) { const b = S.bat; return b.u.map((_, k) => k).filter(k => esRival(b.u[i].j, b.u[k].j) && cabeza(b.u, k) && modsM(k).length).map(k => { const P = (D || modsM(i)).map(m => ({ ...m })), A = modsM(k), n = infoM(k, i, P); let mj = null, d = 1e9; if (n.ve) for (const a of A) for (const p of P) { const e = Math.hypot(a.x - p.x, a.y - p.y); if (e < d) { d = e; mj = [[a.x, a.y], [p.x, p.y]]; } } return { k, ve: n.ve, cob: n.cob, li: mj }; }); }
function vistaM(i, D, t = 0) {
  const b = S.bat, k = [b.id, i, b.gi, turnoDe(), b.fase, D ? escP(D.map(m => [m.x, m.y])) : '', ...b.u.map(u => `${u.p}/${u.res}/${u.tr}/${vivas(u)}/${u.con}/${u.hecho}`)].join('|'), v = MES.veo;
  if (v?.k === k) return v.l; if (D && v?.i === i && t - v.t < 130) { v.pend = 1; return v.l; } return (MES.veo = { k, i, t, l: veoM(i, D) }).l;
}
const vistaH = l => { const a = l.filter(x => x.ve && !x.cob).length, c = l.filter(x => x.ve && x.cob).length, n = l.length - a - c; return l.length ? a + c ? `La ven ${[a && `<b class="vr">${a} sin cobertura</b>`, c && `<b class="va">${c} con cobertura</b>`].filter(Boolean).join(' y ')}.${n ? ` No la ${n > 1 ? 'ven' : 've'} ${n}.` : ''}` : '<b class="vv">No la ve ningún enemigo.</b>' : ''; };
// El aviso va encima del mapa, para verlo mientras se arrastra
const ponV = h => { const e = MES.el.querySelector('.mvis'); if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; e.hidden = !h; } if (!MES.med) e.classList.remove('arr'); };
// Las líneas de quien ve a la unidad elegida: roja, sin cobertura; amarilla a rayas, con cobertura
function pintaV(c, i, D, px, t) {
  const l = vistaM(i, D, t); for (const x of l) if (x.li) { c.beginPath(); c.moveTo(...x.li[0]); c.lineTo(...x.li[1]); c.setLineDash(x.cob ? [6 * px, 5 * px] : []); c.lineWidth = 3.6 * px; c.strokeStyle = 'rgba(0,0,0,.55)'; c.stroke(); c.lineWidth = 1.8 * px; c.strokeStyle = x.cob ? COLT.l : '#ff4b3e'; c.stroke(); c.setLineDash([]); }
  ponV(vistaH(l)); const p = MES.veo.pend; MES.veo.pend = 0; return !!p;
}
const leyT = () => `<details class="regla ley"><summary><span><i style="background:${COLT.d}"></i>Tapa</span><span><i style="background:${COLT.l}"></i>Medio cubre</span><span><i class="lz"></i>Zona</span></summary><p><b>Verde (denso):</b> no se ve a través. Detrás del todo, no te pueden disparar, salvo con Fuego indirecto.</p><p><b>Amarillo (ligero):</b> te ven por encima, pero con cobertura: impactan con 1 menos.</p><p><b>Zona, a rayas blancas:</b> si queda entera entre los dos, no os veis. La infantería que está dentro tiene cobertura y, si no ha disparado, solo la ven a 15" o menos (12" si además la tapa un muro verde). Un vehículo no gana nada por estar dentro.</p><p><b>Líneas:</b> al elegir una unidad, roja es quien la ve sin cobertura y amarilla quien la ve con cobertura.</p><p><b>Ver campo de tiro:</b> en verde lo que ve tu unidad, en rojo lo que le tapan, hasta su arma de más alcance. Mira en todas direcciones. Con aro amarillo, los enemigos a tiro; a rayas, los que tienen cobertura. Junto a cada enemigo pone a cuánto está o por qué no: tapada, lejos, trabada u oculta (infantería dentro de una zona, a más de 15" y sin haber disparado). Basta con pisar una zona con parte de la peana para ver desde ella. Las unidades que haya por medio no reciben los disparos.</p></details>`;
