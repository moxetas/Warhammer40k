// ---- El área de tiro: al elegir a quién dispara la unidad, qué ve (verde), qué le tapan (rojo) y hasta dónde llega su arma de más alcance (borde amarillo)
// Usa las mismas reglas que entreT: la zona se ve hasta su borde de salida; lo denso corta donde empieza. Lo ligero no corta
const poliT = q => q.P || [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h]];
// Distancias a las que un rayo cruza un polígono, de menor a mayor
function cortesT(P, x, y, dx, dy) {
  const l = []; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], ex = bx - ax, ey = by - ay, D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) continue; const t = ((ax - x) * ey - (ay - y) * ex) / D, u = ((ax - x) * dy - (ay - y) * dx) / D; if (t >= 0 && u >= 0 && u < 1) l.push(t); }
  return l.sort((a, b) => a - b);
}
const dentroP = (P, x, y) => cortesT(P, x, y, .7071, .7072).length % 2 === 1;
// Hasta dónde ve desde un punto de la miniatura m en cada una de las N direcciones
function abanico(T, m, [x, y], R, N = 240) {
  const { L } = entreT(T, m, { x: -99, y: -99 }), Q = L.filter(q => { const P = poliT(q), xs = P.map(p => p[0]), ys = P.map(p => p[1]); return Math.min(...xs) < x + R && Math.max(...xs) > x - R && Math.min(...ys) < y + R && Math.max(...ys) > y - R; }).map(q => { const P = poliT(q); return { P, z: T.includes(q), d: dentroP(P, x, y) }; });
  return Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a); let r = R; for (const q of Q) { const l = cortesT(q.P, x, y, dx, dy), t = q.z ? l[q.d ? 0 : 1] : q.d ? 0 : l[0]; if (t < r) r = t; } return [x + dx * r, y + dy * r]; });
}
// Hasta dónde se ve: toda la mesa, salvo de noche. El alcance del arma va aparte, con su borde amarillo
const alcV = () => S.bat.gi === 6 ? 18 : 99;
const ojosM = A => A.flatMap(m => (A.length < 12 ? ojoP(m) : [[m.x, m.y]]).map(p => [m, p]));
function areaT(i) {
  const b = S.bat, A = modsM(i), R = alcV(), al = alcM(i), [W, H] = tamM(b), k = [b.id, b.me.m, b.me.t, b.me.w, b.gi, i, al, A.map(m => m.x + ',' + m.y)].join('|'); if (MES.at?.k === k) return MES.at;
  const E = 12, hoja = () => { const c = document.createElement('canvas'); c.width = W * E; c.height = H * E; const x = c.getContext('2d'); x.scale(E, E); return x; }, x = hoja(), y = hoja(), T = terrB(), cir = (z, r) => { z.beginPath(); for (const m of A) { z.moveTo(m.x + r + m.r, m.y); z.arc(m.x, m.y, r + m.r, 0, 7); } };
  cir(x, R); x.fillStyle = '#ff2a1c'; x.fill('nonzero'); x.save(); x.clip('nonzero');
  x.beginPath(); for (const [m, p] of ojosM(A)) { abanico(T, m, p, R + m.r).forEach((q, z) => z ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); } x.fillStyle = '#21d968'; x.fill('nonzero'); x.restore();
  // El borde del alcance: lo de fuera menos lo de dentro
  cir(y, al + .22); y.fillStyle = '#ffd23e'; y.fill('nonzero'); y.globalCompositeOperation = 'destination-out'; cir(y, al - .12); y.fill('nonzero'); return MES.at = { k, c: x.canvas, b: y.canvas };
}
// Por qué no se puede disparar a una unidad, en una palabra, y a cuánto está la que sí. Va escrito junto a ella en la mesa
function porT(i, k, w, n) {
  if (!w) return pulg(n.d); if (/alcance/.test(w)) return `lejos, ${pulg(n.d)}`; if (/trabada/.test(w)) return 'trabada'; if (/no llegan/.test(w)) return 'lejos'; if (n.ve) return ''; const T = terrB(), P = modsM(k), A = modsM(i); return P.some(q => A.some(a => parV(T, a, q))) ? 'oculta' : 'tapada';
}
// Solo sale si se pide con el botón, y para esa unidad: al elegir otra, el mapa vuelve a verse normal
const enTiro = () => MES.ct === S.atU && S.bat.fase === 2 && S.cbp === 1 && !S.tir?.bat && S.bat.u[S.atU] && enMesa(S.atU) && alcM(S.atU) > 0;
function pintaT(c) { const [W, H] = tamM(S.bat); const a = areaT(S.atU); c.save(); c.globalAlpha = .3; c.drawImage(a.c, 0, 0, W, H); c.globalAlpha = .95; c.drawImage(a.b, 0, 0, W, H); c.restore(); }
function pintaTx(c, L, px, letra) {
  const ya = [], w = 52 * px, h = 13 * px, s = MES.g ? 1 : -1; for (const k in MES.po || {}) { const t = MES.po[k], ids = escuadra(S.bat.u, +k), l = L.filter(m => ids.includes(m.u)); if (!t || !l.length) continue; const an = t.length * 3.4 + 4, x = aMe(Math.min(MES.w - an, Math.max(an, aPx(l.reduce((s, m) => s + m.x, 0) / l.length, 0)[0])), 0)[0], y = MES.g ? Math.max(...l.map(m => m.y + m.r)) + 8 * px : Math.min(...l.map(m => m.y - m.r)) - 8 * px; let Y = y; while (ya.some(q => Math.abs(q[0] - x) < w && Math.abs(q[1] - Y) < h)) Y += s * h; ya.push([x, Y]); letra(t, x, Y, 12, MES.bl?.[k] ? '#ffd23e' : '#ff9a8e'); }
}
const botT = () => `<button class="vct" data-g="mTir" aria-pressed="${MES.ct === S.atU}">${MES.ct === S.atU ? 'Quitar campo de tiro' : 'Ver campo de tiro'}</button>`;
function tiroH() { const w = armasT(S.atU)[0]?.arma, l = Object.values(MES.bl || {}), n = l.filter(Boolean).length, c = l.filter(x => x === 2).length; return `<b class="${n ? 'va' : 'vr'}">${n ? `${n} a tiro` : 'Nadie a tiro'}</b>${c ? `, ${c === n ? '' : c + ' '}con cobertura` : ''}<br><small><b class="va">Amarillo</b>: ${esc(w?.n || '')} ${w?.alc || 0}"<br><b class="vv">Verde</b>: lo ve. <b class="vr">Rojo</b>: no.</small>`; }
