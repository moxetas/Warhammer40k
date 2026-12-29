// ---- Los mapas oficiales: data/mapas.json. Mesa de 44 x 60 pulgadas; las coordenadas van en décimas
// b.me.m: qué mapa; b.me.at: 0 si ataca el bando del primer jugador, 1 si ataca el otro. m: nombre del mapa; P: polígono [[x,y]…]
let MAPS = { fd: [], dep: [], m: [] }; const mapC = new Map(), MW = 44, MH = 60;
// Tamaño de la mesa, sin depender de los puntos (b.me.w: 1 pequeña, 2 mediana, 3 grande; 0 en las batallas de antes). El oficial es el mediano: en los otros, el mapa se encoge o se estira entero
const TAMO = [[MW, MH], [36, 48], [MW, MH], [48, 72]], TAMS = [[48, 36], [48, 36], [60, 44], [72, 48]];
const parM = l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push([l[i] / 10, l[i + 1] / 10]); return o; }, giraP = (P, W, H) => P.map(([x, y]) => [W - x, H - y]);
function cajaP(P) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); let a = 0, cx = 0, cy = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = p[0] * q[1] - q[0] * p[1]; a += k; cx += (p[0] + q[0]) * k; cy += (p[1] + q[1]) * k; }); return { P, x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y, cx: cx / 3 / a, cy: cy / 3 / a }; }
const mapaD = id => MAPS.m.find(m => m.id === id);
function mapaM(id, w = 2) {
  const ck = id + '.' + w; if (mapC.has(ck)) return mapC.get(ck); const m = mapaD(id); if (!m) return null; const [W, H] = TAMO[w], parE = l => parM(l).map(([x, y]) => [x * W / MW, y * H / MH]), d = MAPS.dep[m.d], z = parE(d.z), O = { c: 0, e: 1, h: 2, H: 2 }, T = m.a.map(([p, o], i) => ({ k: 'a', i, o, ...cajaP(parE(p)) })), t = parE(d.t), R = m.r.flatMap(([k, p]) => { const P = parE(p); return [{ k, ...cajaP(P) }, { k, ...cajaP(giraP(P, W, H)) }]; });
  // De qué zona es cada pieza (t), y qué tiene cada zona (te): d, algo denso; l, solo ligero; n, nada
  for (const r of R) { const n = q => r.P.filter(p => enPol(q.P, p[0] * .9 + r.cx * .1, p[1] * .9 + r.cy * .1)).length; r.t = T.reduce((a, q) => n(q) > n(a) ? q : a).i; } for (const q of T) { const l = R.filter(r => r.t === q.i); q.te = l.some(r => r.k === 'd') ? 'd' : l.length ? 'l' : 'n'; }
  const lado = (p) => (t[1][0] - t[0][0]) * (p[1] - t[0][1]) - (t[1][1] - t[0][1]) * (p[0] - t[0][0]), z0 = cajaP(z), s0 = Math.sign(lado([z0.cx, z0.cy]));
  const x = { id, d, W, H, Z: [z0, cajaP(giraP(z, W, H))].map(q => ({ ...q, W, H })), T, R, O: T.filter(q => q.o).sort((a, b) => O[a.o] - O[b.o] || a.cy - b.cy), suyo: p => Math.sign(lado(p)) === s0 ? 0 : 1 }; mapC.set(ck, x); return x;
}
const mapB = b => b?.me?.m ? mapaM(b.me.m, b.me.w || 2) : null, bandoM = (b, j) => (b.j[j].bd === b.j[0].bd ? 0 : 1) ^ b.me.at; // 0: atacante; 1: defensor
const enPol = (P, x, y) => { let d = false; for (let i = 0, k = P.length - 1; i < P.length; k = i++) { const [a, b] = P[i], [c, e] = P[k]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
const distS = (x, y, [a, b], [c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
const distP = (P, x, y) => { if (enPol(P, x, y)) return 0; let m = 99; for (let i = 0; i < P.length; i++) m = Math.min(m, distS(x, y, P[i], P[(i + 1) % P.length])); return m; };
const cercaP = (q, m, r) => m.x > q.x - r && m.x < q.x + q.w + r && m.y > q.y - r && m.y < q.y + q.h + r && distP(q.P, m.x, m.y) <= r;
const cortaS = (a, b, c, d) => { const k = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, c) * k(a, b, d) < 0 && k(c, d, a) * k(c, d, b) < 0; };
const cruzaP = (q, a, b) => !(Math.max(a[0], b[0]) < q.x || Math.min(a[0], b[0]) > q.x + q.w || Math.max(a[1], b[1]) < q.y || Math.min(a[1], b[1]) > q.y + q.h) && (enPol(q.P, ...a) || enPol(q.P, ...b) || q.P.some((p, i) => cortaS(a, b, p, q.P[(i + 1) % q.P.length])));
// Dentro de la zona del todo, con la peana entera; en los bordes de la mesa no hay margen que mirar
const CIR8 = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
const enZona = (z, m, r = m.r) => z.P ? enPol(z.P, m.x, m.y) && (!r || CIR8.every(([a, b]) => enPol(z.P, Math.min(z.W - .01, Math.max(.01, m.x + a * r * .97)), Math.min(z.H - .01, Math.max(.01, m.y + b * r * .97))))) : m.x >= z.x && m.x <= z.x + z.w && m.y >= z.y && m.y <= z.y + z.h;
// Los vehículos y los monstruos no pueden quedarse encima de lo denso ni atravesarlo
const muroM = m => { const x = m.g && mapB(S.bat); return !!x && x.R.some(q => q.k === 'd' && cercaP(q, m, m.r * .85)); };
const cruzaMuro = (m, a) => { const x = m.g && S.bat.gi !== 5 && mapB(S.bat); return !!x && !tieneC(F.get(S.bat.u[m.u].f), 'FLY') && x.R.some(q => q.k === 'd' && cruzaP(q, a, [m.x, m.y])); };
// Un sitio detrás de otro para colocar un ejército: primero lo más cercano al rival
const sitiosM = b => j => { const x = mapB(b), s = bandoM(b, j), z = x.Z[s], o = x.Z[1 - s], l = []; for (let y = z.y + 1; y < z.y + z.h; y += .8) for (let q = z.x + 1; q < z.x + z.w; q += .8) if (enPol(z.P, q, y)) l.push([q, y, Math.round(distP(o.P, q, y)) + Math.hypot(q - z.cx, y - z.cy) / 200]); return l.sort((a, c) => a[2] - c[2]); };

// ---- El dibujo del mapa
function sueloMap(id, T, w = 2) {
  const k = `m${id}.${T}.${w}`; if (FONM.has(k)) return FONM.get(k); const x = mapaM(id, w), { W: MW, H: MH } = x, E1 = T ? T / MW : 22, s = document.createElement('canvas'); s.width = Math.round(MW * E1); s.height = Math.round(MH * E1); const c = s.getContext('2d'), z = azarF(500 + +id), n = (a, b) => a + z() * (b - a), cam = P => { c.beginPath(); P.forEach(p => c.lineTo(...p)); c.closePath(); }; c.scale(E1, E1);
  c.fillStyle = '#4b463b'; c.fillRect(0, 0, MW, MH);
  for (let i = 0; i < 200; i++) { const a = n(0, MW), b = n(0, MH), r = n(1, 5), g = c.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, (z() < .5 ? '#5d5647' : '#3b362d') + '77'); g.addColorStop(1, '#4b463b00'); c.fillStyle = g; c.fillRect(a - r, b - r, 2 * r, 2 * r); }
  if (T) for (const [i, k2] of [[0, '#e0483f'], [1, '#3f8fe0']]) { cam(x.Z[i].P); c.fillStyle = k2 + '66'; c.fill(); }
  else for (let i = 0; i < 1500; i++) { c.fillStyle = z() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.16)'; c.fillRect(n(0, MW), n(0, MH), n(.04, .2), n(.04, .13)); }
  for (const q of x.T) { c.save(); cam(q.P); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = T ? 2 : 10; c.fillStyle = '#74706a'; c.fill(); c.shadowBlur = 0; c.clip(); if (!T) { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .05; for (let a = q.x; a < q.x + q.w; a += 1.1) { c.beginPath(); c.moveTo(a, q.y); c.lineTo(a, q.y + q.h); c.stroke(); } for (let a = q.y; a < q.y + q.h; a += 1.1) { c.beginPath(); c.moveTo(q.x, a); c.lineTo(q.x + q.w, a); c.stroke(); } for (let i = 0; i < q.w * q.h / 2; i++) { c.fillStyle = ['#8f8a80', '#5b5852', '#7a6150'][i % 3]; const a = n(.08, .34); c.fillRect(q.x + n(0, q.w), q.y + n(0, q.h), a, a * .7); } } c.restore(); cam(q.P); c.lineWidth = T ? .2 : .18; c.strokeStyle = COLT.z; c.setLineDash(T ? [] : [.7, .45]); c.stroke(); c.setLineDash([]); }
  for (const q of x.R) { c.save(); cam(q.P); const d = q.k === 'd'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = T ? 1 : d ? 12 : 5; c.shadowOffsetX = T ? 0 : d ? 5 : 2; c.shadowOffsetY = T ? 0 : d ? 6 : 2; c.fillStyle = T ? COLT[d ? 'd' : 'l'] : d ? '#7f9c84' : '#a08a3a'; c.fill(); c.shadowColor = 'transparent'; c.clip(); if (d && !T) { c.fillStyle = 'rgba(70,64,54,.5)'; for (let i = 0; i < 26; i++) c.fillRect(q.x + n(0, q.w), q.y + n(0, q.h), n(.1, .5), n(.05, .2)); } c.restore(); if (!T) { c.lineWidth = .3; c.lineJoin = 'round'; c.strokeStyle = COLT[d ? 'd' : 'l']; cam(q.P); c.stroke(); } }
  if (T) for (const q of x.O) { c.beginPath(); c.arc(q.cx, q.cy, 1.5, 0, 7); c.fillStyle = '#15130f'; c.fill(); c.lineWidth = .5; c.strokeStyle = '#fff'; c.stroke(); }
  c.strokeStyle = '#1a1512'; c.lineWidth = .5; c.strokeRect(0, 0, MW, MH); if (!T) { if (FONM.size > 60) FONM.clear(); } FONM.set(k, s); return s;
}
const sueloB = b => mapB(b) ? sueloMap(b.me.m, 0, b.me.w || 2) : sueloM(b.me.t, ...tamM(b));

// ---- Elegirlo al preparar la guerra
const mapOK = G => MAPS.m.length > 0 && (G.n === 2 || G.modo === 'eq' && G.n <= 4), nomMap = m => `${MAPS.fd[m.f[0]][1]}${m.f[0] === m.f[1] ? '' : ' y ' + MAPS.fd[m.f[1]][1].toLowerCase()}`;
const wG = G => G.w || (G.n > 4 ? 3 : 2), medW = (w, ofi) => (ofi ? TAMO : TAMS)[w].join('" × ') + '"', TNOM = ['', 'Pequeño', 'Mediano', 'Grande'];
// Una batalla de mentira con lo elegido, para dibujar las zonas y los objetivos antes de empezar
const batG = (G, t, m) => ({ tam: +S.pre.tam, me: { t, m, w: wG(G), at: 0 }, j: Array.from({ length: G.n }, (_, i) => ({ bd: G.n > 2 && G.modo === 'eq' ? G.bd[i] : i })) });
function terrG(cab, G) {
  const ofi = mapOK(G); if (ofi && G.mis && !G.m) G.m = 'azar'; if (!ofi) G.m = ''; G.dp ??= 0; const w = wG(G), l = MAPS.m.filter(m => m.d === G.dp), md = mapaD(G.m), al = (a, c) => Math.round(a * c[1] / c[0]);
  const sim = `<div class="maps sim">${TERRM.map(([n], i) => `<button data-g="mTe" data-v="${i}" aria-pressed="${!G.m && (G.t || 0) === i}"><canvas width="240" height="${al(240, TAMS[w])}" data-te="${i}"></canvas><small>${n}</small></button>`).join('')}</div>`;
  const ver = G.m === 'azar' ? `<div class="mapv"><p><b>${G.mis ? 'El mapa que os toque' : 'Un mapa al azar'}</b><br>Lo verás al salir al campo.</p></div>` : `<div class="mapv"><canvas id="mapv" width="${G.m ? 440 : 720}" height="${G.m ? al(440, TAMO[w]) : al(720, TAMS[w])}" class="${G.m ? 'alt' : ''}"></canvas><p><b>${G.m ? `${esc(nomMap(md))} · ${md.l}` : TERRM[G.t || 0][0]}</b> · ${medW(w, G.m)}</p></div>`;
  const mal = w === 1 && (+S.pre.tam > 1000 || G.n > 2) ? '<p class="gult">Es pequeño para tantas tropas: las que no quepan empezarán en reserva.</p>' : '';
  return `${cab}<h3>Tamaño</h3><div class="tams">${[1, 2, 3].map(k => `<button data-g="mTa" data-v="${k}" aria-pressed="${k === w}"><i style="width:${TAMO[k][0] * .8}px;height:${TAMO[k][1] * .8}px"></i><b>${TNOM[k]}</b><small>${medW(k, ofi)}</small></button>`).join('')}</div>${mal}${ver}${leyT()}${ofi ? `<div class="ops">${opB('mMp', 'azar', G.mis ? 'El mapa que os toque' : 'Un mapa oficial al azar', G.mis ? 'Uno de los que recomienda el mazo para tu plan de batalla' : 'La app saca uno de los 45 al empezar', `aria-pressed="${G.m === 'azar'}"`)}</div><h3>Mapas oficiales</h3><div class="chf">${MAPS.dep.map((d, i) => `<button data-g="mDp" data-v="${i}" aria-pressed="${G.dp === i}">${esc(d.n)}</button>`).join('')}</div><div class="maps">${l.map(m => `<button data-g="mMp" data-v="${m.id}" aria-pressed="${G.m === m.id}"><canvas width="176" height="${al(176, TAMO[w])}" data-mp="${m.id}"></canvas><small>${esc(nomMap(m))} · ${m.l}</small></button>`).join('')}</div><p class="nota">Rojo: quien ataca. Azul: quien defiende. Lo sortea la app. Puntos negros: objetivos.${w === 2 ? '' : ' La medida oficial es la mediana: aquí la app lo adapta.'}</p>` : ''}${ofi && G.mis ? '' : `<h3>Mapas sencillos</h3>${sim}`}`;
}
function pintaTe() {
  const G = S.gp; if (!G) return; const w = wG(G), zon = (c, t) => { const b = batG(G, t, ''), [W, H] = tamM(b), x = c.getContext('2d'), k = c.width / W; x.drawImage(sueloM(t, W, H), 0, 0, c.width, c.height); b.j.forEach((_, j) => { const z = zonaM(b, j); x.fillStyle = COLM[j] + '66'; x.fillRect(z.x * k, z.y * k, z.w * k, z.h * k); }); x.lineWidth = Math.max(2, k * .35); x.strokeStyle = '#ffd65c'; for (const o of objsM(b)) { x.beginPath(); x.arc(o[0] * k, o[1] * k, RO * k, 0, 7); x.stroke(); } };
  for (const c of document.querySelectorAll('[data-te]')) zon(c, +c.dataset.te); for (const c of document.querySelectorAll('[data-mp]')) c.getContext('2d').drawImage(sueloMap(c.dataset.mp, 176, w), 0, 0);
  const v = $('#mapv'); if (v) G.m ? v.getContext('2d').drawImage(sueloMap(G.m, 440, w), 0, 0) : zon(v, G.t || 0);
}
const meG = G => { const m = mapOK(G) && G.m ? G.m === 'azar' ? G.mis && misOK(G) ? 'azar' : MAPS.m[Math.floor(RND() * MAPS.m.length)].id : G.m : ''; return { t: G.t || 0, m, at: m && RND() < .5 ? 1 : 0, w: wG(G) }; };
