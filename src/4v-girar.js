// ---- Girar en la mesa: u.an, hacia dónde mira la unidad (grados, 0 arriba de la mesa; -1, sin decidir). Se tira del círculo ↻ que sale junto a la unidad elegida o de los botones.
// Girar no gasta movimiento (03.01), pero quien gira ya no cuenta como quieta (09.04), aunque las armas Pesadas solo miran si se ha movido más de 3" (24.16): u.gir = 'turno|cómo miraba'. Las peanas son redondas, así que el giro no cambia lo que se ve ni a qué distancia
const GRA = Math.PI / 180, nor360 = a => (Math.round(a) % 360 + 360) % 360, haGirado = i => escuadra(S.bat.u, i).some(k => S.bat.u[k].gir.startsWith(turnoDe() + '|'));
// Hacia dónde mira ahora: lo guardado o, si no, lo que se está pintando
const anDe = i => { const b = S.bat, u = b.u[i]; if (u.an >= 0) return u.an; const q = MES.an.get(i + '.0'); if (q) return nor360(q.a / GRA); const z = zonaM(b, u.j), [W, H] = tamM(b); return nor360(Math.atan2(H / 2 - (z.cy ?? z.y + z.h / 2), W / 2 - (z.cx ?? z.x + z.w / 2)) / GRA + 90); };
const cenM = ms => [ms.reduce((s, m) => s + m.x, 0) / ms.length, ms.reduce((s, m) => s + m.y, 0) / ms.length];
const puedeG = i => { const b = S.bat; return i != null && !!b?.u[i] && enMesa(i) && puedoM(b.u[i].j) && !S.gx && !S.tir?.bat && !MES.med && (desplM() ? !b.j[b.u[i].j].dl : b.fase === 1 && b.u[i].j === b.turno && !enTiro()) && limM(i).L > 0; };
// Dónde se pinta el tirador; si por delante se sale de la vista, va por detrás
function asaG() {
  const i = S.gu; if (!puedeG(i)) return null; const G = MES.arr?.giro, ms = MES.arr?.ms || modsM(i); if (!ms.length || MES.arr && !G) return null; const [cx, cy] = cenM(ms), s = esM(), a = G ? G.an : anDe(i), R = Math.max(...ms.map(m => Math.hypot(m.x - cx, m.y - cy) + m.r)) + 26 / s;
  const en = o => { const x = cx + R * Math.sin((a + o) * GRA), y = cy - R * Math.cos((a + o) * GRA), p = aPx(x, y); return { i, cx, cy, a, o, x, y, p, ok: p[0] > 14 && p[1] > 14 && p[0] < MES.w - 14 && p[1] < MES.h - 14 }; }; if (G) return en(G.o); return [0, 180, 90, 270].map(en).find(q => q.ok) || null;
}
function pintaAs(c, px) {
  const q = asaG(); if (!q) return; const r = 14 * px, d = Math.hypot(q.x - q.cx, q.y - q.cy), ux = (q.x - q.cx) / d, uy = (q.y - q.cy) / d; c.beginPath(); c.moveTo(q.x - ux * r * 1.8, q.y - uy * r * 1.8); c.lineTo(q.x - ux * r, q.y - uy * r); c.lineWidth = 2 * px; c.strokeStyle = '#fff'; c.stroke();
  c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fillStyle = '#f2ead2'; c.fill(); c.lineWidth = 2 * px; c.strokeStyle = '#15130f'; c.stroke(); c.beginPath(); c.arc(q.x, q.y, r * .5, -.4, 4.4); c.lineWidth = 2.4 * px; c.stroke(); const x = q.x + r * .5 * Math.cos(-.4), y = q.y + r * .5 * Math.sin(-.4); c.beginPath(); c.moveTo(x - r * .34, y - r * .1); c.lineTo(x + r * .3, y - r * .22); c.lineTo(x + r * .02, y + r * .4); c.closePath(); c.fillStyle = '#15130f'; c.fill();
}
// Coge el tirador: devuelve true si se ha tocado
function cogeG(q) { const h = asaG(); if (!h || Math.hypot(q[0] - h.p[0], q[1] - h.p[1]) > 24) return false; const li = limM(h.i), ms = modsM(h.i); MES.arr = { i: h.i, li, b0: ms, ms, o: origM(h.i, li.k), v: [0, 0], giro: { a0: h.a, an: h.a, o: h.o, solo: !!S.solo || ms.length < 2 } }; return true; }
// Las miniaturas, giradas g grados alrededor del centro de la unidad. Cada una mueve lo que mueve: no puede pasarse
const rotaM = (ms, g) => { const [x, y] = cenM(ms), s = Math.sin(g * GRA), c = Math.cos(g * GRA); return ms.map(m => ({ ...m, x: x + (m.x - x) * c - (m.y - y) * s, y: y + (m.x - x) * s + (m.y - y) * c })); };
const noGira = (i, ms, li, o) => ms.some((m, n) => Math.hypot(m.x - o[n][0], m.y - o[n][1]) > li.L + .01) ? 'No le llega el movimiento para girar tanto' : noCabe(i, ms, li);
function mueveG(q) {
  const A = MES.arr, G = A.giro, [x, y] = aMe(...q), [cx, cy] = cenM(A.b0); let a = nor360(Math.atan2(y - cy, x - cx) / GRA + 90 - G.o); if (a % 45 < 4 || a % 45 > 41) a = nor360(Math.round(a / 45) * 45); G.an = a; if (!G.solo) A.ms = rotaM(A.b0, a - G.a0); const no = G.solo ? '' : noGira(A.i, A.ms, A.li, A.o); rotM(no || 'Suéltala mirando hacia ahí', !!no); pideM();
}
// Deja la unidad girada. Si así no cabe, prueba con un poco menos
function giraM(i, g, solo, a0 = anDe(i)) {
  const b = S.bat, us = b.u, li = limM(i), b0 = modsM(i), o = origM(i, li.k), t = turnoDe(); let q = Math.abs(((g + 180) % 360 + 360) % 360 - 180), s = g === 180 ? 1 : ((g + 180) % 360 + 360) % 360 - 180 < 0 ? -1 : 1, ms = null, no = ''; if (!q) return false;
  if (solo || b0.length < 2) ms = b0; else for (let v = q; v >= 3; v -= 3) { const l = rotaM(b0, s * v).map(m => ({ ...m, x: Math.round(m.x * 10) / 10, y: Math.round(m.y * 10) / 10 })), x = noGira(i, l, li, o); no ||= x; if (!x) { ms = l; q = v; break; } }
  if (!ms) { aviso(no); return false; } const an = nor360(a0 + s * q); for (const z of escuadra(us, i)) { if (!desplM() && !us[z].gir.startsWith(t + '|')) us[z].gir = `${t}|${us[z].an}`; } if (ms !== b0) dejaM(i, ms, li.k); for (const z of escuadra(us, i)) us[z].an = an; if (no) aviso(no); subirBat(); return true;
}
function sueltaG() { const A = MES.arr, G = A.giro; MES.arr = null; MES.toque = null; rotM(''); giraM(A.i, G.an - G.a0, G.solo, G.a0); persistir(); red(); }
// Al mover, mira hacia donde va; al desplegar se queda como estaba
function miraA(i, antes, ms) { if (desplM() || antes.length !== ms.length || !ms.length) return; const [x, y] = cenM(antes), [X, Y] = cenM(ms); if (Math.hypot(X - x, Y - y) > .4) { const an = nor360(Math.atan2(Y - y, X - x) / GRA + 90); for (const z of escuadra(S.bat.u, i)) S.bat.u[z].an = an; } }
const giraH = i => puedeG(i) ? `<button data-g="mGi" data-v="-45" aria-label="Girar a la izquierda">↺ Girar</button><button data-g="mGi" data-v="45" aria-label="Girar a la derecha">Girar ↻</button>` : '', giraN = i => !desplM() && haGirado(i) ? '<p class="nota">Girar no gasta movimiento, pero este turno ya no cuenta como quieta. Las armas Pesadas conservan su +1.</p>' : '';
