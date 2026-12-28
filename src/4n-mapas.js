// ---- Los mapas oficiales: data/mapas.json. Mesa de 44 x 60 pulgadas; las coordenadas van en décimas
// b.me.m: qué mapa; b.me.at: 0 si ataca el bando del primer jugador, 1 si ataca el otro. m: nombre del mapa; P: polígono [[x,y]…]
let MAPS = { fd: [], dep: [], m: [] }; const mapC = new Map(), MW = 44, MH = 60;
const parM = l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push([l[i] / 10, l[i + 1] / 10]); return o; }, giraP = P => P.map(([x, y]) => [MW - x, MH - y]);
function cajaP(P) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); let a = 0, cx = 0, cy = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = p[0] * q[1] - q[0] * p[1]; a += k; cx += (p[0] + q[0]) * k; cy += (p[1] + q[1]) * k; }); return { P, x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y, cx: cx / 3 / a, cy: cy / 3 / a }; }
const mapaD = id => MAPS.m.find(m => m.id === id);
function mapaM(id) {
  if (mapC.has(id)) return mapC.get(id); const m = mapaD(id); if (!m) return null; const d = MAPS.dep[m.d], z = parM(d.z), O = { c: 0, e: 1, h: 2, H: 2 }, T = m.a.map(([p, o], i) => ({ k: 'a', i, o, ...cajaP(parM(p)) })), t = parM(d.t);
  const lado = (p) => (t[1][0] - t[0][0]) * (p[1] - t[0][1]) - (t[1][1] - t[0][1]) * (p[0] - t[0][0]), z0 = cajaP(z), s0 = Math.sign(lado([z0.cx, z0.cy]));
  const x = { id, d, Z: [z0, cajaP(giraP(z))], T, R: m.r.flatMap(([k, p]) => { const P = parM(p); return [{ k, ...cajaP(P) }, { k, ...cajaP(giraP(P)) }]; }), O: T.filter(q => q.o).sort((a, b) => O[a.o] - O[b.o] || a.cy - b.cy), suyo: p => Math.sign(lado(p)) === s0 ? 0 : 1 }; mapC.set(id, x); return x;
}
const mapB = b => b?.me?.m ? mapaM(b.me.m) : null, bandoM = (b, j) => (b.j[j].bd === b.j[0].bd ? 0 : 1) ^ b.me.at; // 0: atacante; 1: defensor
const enPol = (P, x, y) => { let d = false; for (let i = 0, k = P.length - 1; i < P.length; k = i++) { const [a, b] = P[i], [c, e] = P[k]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
const distS = (x, y, [a, b], [c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
const distP = (P, x, y) => { if (enPol(P, x, y)) return 0; let m = 99; for (let i = 0; i < P.length; i++) m = Math.min(m, distS(x, y, P[i], P[(i + 1) % P.length])); return m; };
const cercaP = (q, m, r) => m.x > q.x - r && m.x < q.x + q.w + r && m.y > q.y - r && m.y < q.y + q.h + r && distP(q.P, m.x, m.y) <= r;
const cortaS = (a, b, c, d) => { const k = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, c) * k(a, b, d) < 0 && k(c, d, a) * k(c, d, b) < 0; };
const cruzaP = (q, a, b) => !(Math.max(a[0], b[0]) < q.x || Math.min(a[0], b[0]) > q.x + q.w || Math.max(a[1], b[1]) < q.y || Math.min(a[1], b[1]) > q.y + q.h) && (enPol(q.P, ...a) || enPol(q.P, ...b) || q.P.some((p, i) => cortaS(a, b, p, q.P[(i + 1) % q.P.length])));
// Dentro de la zona del todo, con la peana entera; en los bordes de la mesa no hay margen que mirar
const CIR8 = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
const enZona = (z, m, r = m.r) => z.P ? enPol(z.P, m.x, m.y) && (!r || CIR8.every(([a, b]) => enPol(z.P, Math.min(MW - .01, Math.max(.01, m.x + a * r * .97)), Math.min(MH - .01, Math.max(.01, m.y + b * r * .97))))) : m.x >= z.x && m.x <= z.x + z.w && m.y >= z.y && m.y <= z.y + z.h;
// Los vehículos y los monstruos no pueden quedarse encima de lo denso ni atravesarlo
const muroM = m => { const x = m.g && mapB(S.bat); return !!x && x.R.some(q => q.k === 'd' && cercaP(q, m, m.r * .85)); };
const cruzaMuro = (m, a) => { const x = m.g && S.bat.gi !== 5 && mapB(S.bat); return !!x && !tieneC(F.get(S.bat.u[m.u].f), 'FLY') && x.R.some(q => q.k === 'd' && cruzaP(q, a, [m.x, m.y])); };
// Un sitio detrás de otro para colocar un ejército: primero lo más cercano al rival
const sitiosM = b => j => { const x = mapB(b), s = bandoM(b, j), z = x.Z[s], o = x.Z[1 - s], l = []; for (let y = z.y + 1; y < z.y + z.h; y += .8) for (let q = z.x + 1; q < z.x + z.w; q += .8) if (enPol(z.P, q, y)) l.push([q, y, Math.round(distP(o.P, q, y)) + Math.hypot(q - z.cx, y - z.cy) / 200]); return l.sort((a, c) => a[2] - c[2]); };

// ---- El dibujo del mapa
function sueloMap(id, T) {
  const k = `m${id}.${T}`; if (FONM.has(k)) return FONM.get(k); const x = mapaM(id), E1 = T ? T / MW : 22, s = document.createElement('canvas'); s.width = Math.round(MW * E1); s.height = Math.round(MH * E1); const c = s.getContext('2d'), z = azarF(500 + +id), n = (a, b) => a + z() * (b - a), cam = P => { c.beginPath(); P.forEach(p => c.lineTo(...p)); c.closePath(); }; c.scale(E1, E1);
  c.fillStyle = '#4b463b'; c.fillRect(0, 0, MW, MH);
  for (let i = 0; i < 200; i++) { const a = n(0, MW), b = n(0, MH), r = n(1, 5), g = c.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, (z() < .5 ? '#5d5647' : '#3b362d') + '77'); g.addColorStop(1, '#4b463b00'); c.fillStyle = g; c.fillRect(a - r, b - r, 2 * r, 2 * r); }
  if (T) for (const [i, k2] of [[0, '#e0483f'], [1, '#3f8fe0']]) { cam(x.Z[i].P); c.fillStyle = k2 + '66'; c.fill(); }
  else for (let i = 0; i < 1500; i++) { c.fillStyle = z() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.16)'; c.fillRect(n(0, MW), n(0, MH), n(.04, .2), n(.04, .13)); }
  for (const q of x.T) { c.save(); cam(q.P); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = T ? 2 : 10; c.fillStyle = '#74706a'; c.fill(); c.shadowBlur = 0; c.clip(); if (!T) { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .05; for (let a = q.x; a < q.x + q.w; a += 1.1) { c.beginPath(); c.moveTo(a, q.y); c.lineTo(a, q.y + q.h); c.stroke(); } for (let a = q.y; a < q.y + q.h; a += 1.1) { c.beginPath(); c.moveTo(q.x, a); c.lineTo(q.x + q.w, a); c.stroke(); } for (let i = 0; i < q.w * q.h / 2; i++) { c.fillStyle = ['#8f8a80', '#5b5852', '#7a6150'][i % 3]; const a = n(.08, .34); c.fillRect(q.x + n(0, q.w), q.y + n(0, q.h), a, a * .7); } } c.restore(); cam(q.P); c.lineWidth = q.o ? (T ? .5 : .16) : .1; c.strokeStyle = q.o ? '#ffd65c' : 'rgba(255,240,205,.5)'; c.stroke(); }
  for (const q of x.R) { c.save(); cam(q.P); const d = q.k === 'd'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = T ? 1 : d ? 12 : 5; c.shadowOffsetX = T ? 0 : d ? 5 : 2; c.shadowOffsetY = T ? 0 : d ? 6 : 2; c.fillStyle = d ? '#c3bcab' : '#a5823f'; c.fill(); c.shadowColor = 'transparent'; c.clip(); if (d && !T) { c.fillStyle = 'rgba(70,64,54,.5)'; for (let i = 0; i < 26; i++) c.fillRect(q.x + n(0, q.w), q.y + n(0, q.h), n(.1, .5), n(.05, .2)); } c.lineWidth = T ? .2 : .2; c.strokeStyle = d ? '#ece5d2' : '#d0aa5c'; cam(q.P); c.stroke(); c.restore(); }
  c.strokeStyle = '#1a1512'; c.lineWidth = .5; c.strokeRect(0, 0, MW, MH); if (!T) { if (FONM.size > 60) FONM.clear(); } FONM.set(k, s); return s;
}
const sueloB = b => mapB(b) ? sueloMap(b.me.m, 0) : sueloM(b.me.t, ...tamM(b));

// ---- Elegirlo al preparar la guerra
const mapOK = G => MAPS.m.length > 0 && (G.n === 2 || G.modo === 'eq' && G.n <= 4), nomMap = m => `${MAPS.fd[m.f[0]][1]}${m.f[0] === m.f[1] ? '' : ' y ' + MAPS.fd[m.f[1]][1].toLowerCase()}`;
function terrG(cab, G) {
  const sim = `<div class="terrs">${TERRM.map(([n], i) => `<button data-g="mTe" data-v="${i}" aria-pressed="${(!mapOK(G) || !G.m) && (G.t || 0) === i}"><canvas width="336" height="252" data-te="${i}"></canvas><b>${n}</b></button>`).join('')}</div>`; if (!mapOK(G)) return cab + sim; if (G.mis && !G.m) G.m = 'azar'; G.dp ??= 0; const l = MAPS.m.filter(m => m.d === G.dp);
  return `${cab}<div class="ops">${opB('mMp', 'azar', G.mis ? 'El mapa que os toque' : 'Un mapa oficial al azar', G.mis ? 'Uno de los tres que recomienda el mazo para vuestras dos misiones' : 'La app saca uno de los 45 al empezar', `aria-pressed="${G.m === 'azar'}"`)}</div><h3>O elígelo</h3><div class="chf">${MAPS.dep.map((d, i) => `<button data-g="mDp" data-v="${i}" aria-pressed="${G.dp === i}">${esc(d.n)}</button>`).join('')}</div><div class="maps">${l.map(m => `<button data-g="mMp" data-v="${m.id}" aria-pressed="${G.m === m.id}"><canvas width="176" height="240" data-mp="${m.id}"></canvas><small>${esc(nomMap(m))} · ${m.l}</small></button>`).join('')}</div><p class="nota">En rojo despliega quien ataca y en azul quien defiende: lo sortea la app. Lo que tiene borde amarillo son los objetivos. Mesa de 44" × 60".</p>${G.mis ? '' : `<details class="regla" ${G.m ? '' : 'open'}><summary>Mesas sencillas</summary>${sim}</details>`}`;
}
const pintaTe = () => { for (const c of document.querySelectorAll('[data-te]')) c.getContext('2d').drawImage(sueloM(+c.dataset.te, 48, 36), 0, 0, 336, 252); for (const c of document.querySelectorAll('[data-mp]')) c.getContext('2d').drawImage(sueloMap(c.dataset.mp, 176), 0, 0); };
const meG = G => { const m = mapOK(G) && G.m ? G.m === 'azar' ? G.mis && misOK(G) ? 'azar' : MAPS.m[Math.floor(RND() * MAPS.m.length)].id : G.m : ''; return { t: G.t || 0, m, at: m && RND() < .5 ? 1 : 0 }; };
