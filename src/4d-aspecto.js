// ---- El aspecto de cada uno: nombre de su app, colores y emblema. Va en su usuario ({ n, p, a, f, e, img }), así que lo tiene en todos sus móviles y los demás lo ven en su perfil
// p: color principal, a: detalles, f: fondo. De esos tres salen todos los demás, siempre legibles
const ESTILOS = [['Waaagh!!', '#567a1c', '#e8a04c', '#11120e'], ['Sangre y oro', '#c4202f', '#c9a052', '#120a0b'], ['Azul y oro', '#2a6cae', '#e0b04f', '#0f1419'], ['Acero', '#5b636e', '#d7dde3', '#0c0d0f'], ['Necrón', '#1e7a4a', '#6dffa0', '#08100c'], ['Peste', '#6f7a2a', '#d8c86a', '#12130b'], ['Turquesa', '#17808c', '#f0c04a', '#081315'], ['Violeta', '#7a3aa8', '#ff9ad4', '#120c17'], ['Fuego', '#b5521a', '#ffc44d', '#140d08'], ['Hueso', '#8a7550', '#efe0b8', '#13110d'], ['Rosa', '#c23a7c', '#ffd0e4', '#160b11'], ['Hielo', '#3f7f9c', '#bfeaff', '#0a1114']];
const HEX = /^#[0-9a-f]{6}$/i, FOTO = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]{100,26000}$/;
const giros = (n, f, d = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${+(360 / n * i + d).toFixed(2)})">${f}</g>`).join('');
// Dibujos propios. C: principal, L: detalles, N: fondo
const EMB = {
  orko: ['Orko', () => '<image href="orko.webp" x="-48" y="-48" width="96" height="96" style="clip-path:circle(50%)"/>'],
  eclipse: ['Eclipse', (C, L, N) => [-90, -45, -135, 0, 180, 62, 118].map(a => `<path d="M17-7 48 0 17 7z" fill="${C}" stroke="${L}" stroke-width="1.6" transform="rotate(${a})"/>`).join('') + `<circle r="21" fill="${N}" stroke="${C}" stroke-width="7"/><circle r="25" fill="none" stroke="${L}" stroke-width="1.4"/>`],
  calavera: ['Calavera', (C, L, N) => `<path fill="${L}" d="M0-38C-22-38-32-23-32-7c0 11 5 17 11 21l2 12c0 3 2 5 5 5h28c3 0 5-2 5-5l2-12c6-4 11-10 11-21 0-16-10-31-32-31z"/><g fill="${N}"><ellipse cx="-13" cy="-5" rx="8.5" ry="9.5"/><ellipse cx="13" cy="-5" rx="8.5" ry="9.5"/><path d="M0 5l5 11H-5zM-10 22h3v9h-3zM-1.5 22h3v9h-3zM7 22h3v9H7z"/></g>`],
  estrella: ['Flechas', (C, L, N) => `${giros(8, `<path fill="${L}" d="M-2.5-10V-30H-9L0-44 9-30H2.5V-10z"/>`)}<circle r="13" fill="${C}" stroke="${L}" stroke-width="4"/>`],
  espadas: ['Espadas', (C, L) => [45, -45].map(d => `<g transform="rotate(${d})"><path fill="${L}" d="M-4 16V-34L0-43 4-34V16z"/><path fill="${C}" stroke="${L}" stroke-width="2" d="M-14 16h28v6h-28zM-3.5 22h7v13h-7z"/></g>`).join('')],
  hacha: ['Hacha', (C, L) => `<path fill="${C}" stroke="${L}" stroke-width="2" d="M-3.5-40h7v80h-7z"/><path fill="${L}" d="M5-34C20-38 34-30 38-12 28-18 18-16 5-6zM-5-34C-20-38-34-30-38-12-28-18-18-16-5-6z"/>`],
  escudo: ['Escudo', (C, L) => `<path fill="${C}" stroke="${L}" stroke-width="4" stroke-linejoin="round" d="M0-39 31-29V-3C31 17 18 31 0 40-18 31-31 17-31-3V-29z"/><path fill="${L}" d="M-4.5-25h9v17h17v9h-17v24h-9V1h-17v-9h17z"/>`],
  engranaje: ['Engranaje', (C, L, N) => `<g fill="${L}">${giros(10, '<path d="M-6-26-4.5-41h9L6-26z"/>')}<circle r="30"/></g><circle r="20" fill="${N}"/><circle r="11" fill="${C}"/>`],
  llama: ['Llama', (C, L) => `<path fill="${C}" stroke="${L}" stroke-width="3" d="M3-42C6-25 27-17 27 9 27 28 15 39 0 39S-27 28-27 9C-27-4-19-10-17-22-9-18-8-12-7-8-1-17 5-26 3-42z"/><path fill="${L}" d="M1-6C3 4 13 8 13 20 13 29 7 34 0 34s-13-5-13-14C-13 11-3 6 1-6z"/>`],
  rayo: ['Rayo', (C, L) => `<path fill="${L}" stroke="${C}" stroke-width="3" stroke-linejoin="round" d="M12-42-24 6H-3L-12 42 24-10H4z"/>`],
  cuernos: ['Cuernos', (C, L, N) => `<path fill="${L}" d="M-16-10C-36-12-42-26-37-42-31-30-22-26-10-25zM16-10C36-12 42-26 37-42 31-30 22-26 10-25z"/><path fill="${C}" stroke="${L}" stroke-width="2.5" d="M-19-22Q0-34 19-22L21 8 10 36H-10L-21 8z"/><path fill="${N}" d="M-14-5-3 1-4 7-14 4zM14-5 3 1 4 7 14 4zM-6 18H6V30H-6z"/>`],
  corona: ['Corona', (C, L) => `<path fill="${L}" stroke-linejoin="round" d="M-36 24-40-20-18 0 0-34 18 0 40-20 36 24z"/><path fill="${C}" d="M-36 28h72v9h-72z"/><circle cy="10" r="6" fill="${C}"/>`]
};
const limpiaAp = x => { const a = obj(x), r = {}, n = txt(a.n).trim().slice(0, 24); if (n) r.n = n; if (['p', 'a', 'f'].every(k => HEX.test(a[k]))) for (const k of ['p', 'a', 'f']) r[k] = a[k].toLowerCase(); if (Object.hasOwn(EMB, a.e) && a.e !== 'orko') r.e = a.e; else if (a.e === 'foto' && typeof a.img === 'string' && FOTO.test(a.img)) Object.assign(r, { e: 'foto', img: a.img }); if (Object.hasOwn(TEMAS, txt(a.w))) r.w = a.w; return Object.keys(r).length ? r : null; };
const apDe = id => limpiaAp(nube.usuarios[id]?.ap);
// Colores
const rgbH = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexR = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mezC = (a, b, x) => { const p = rgbH(a), q = rgbH(b); return hexR(p.map((v, i) => v + (q[i] - v) * x)); };
const lumH = h => { const [r, g, b] = rgbH(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contr = (a, b) => { const x = lumH(a), y = lumH(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const hasta = (c, a, ok) => { let r = c; for (let i = 1; i <= 40 && !ok(r); i++) r = mezC(c, a, i / 40); return r; };
function tonos({ p, a, f }) {
  const N = '#000000', B = '#ffffff', ink = mezC('#f5f3ec', a, .04), bg = hasta(f, N, x => lumH(x) < .0085), p1 = mezC(mezC(bg, p, .09), B, .035), p2 = mezC(mezC(bg, p, .15), B, .075), cab = hasta(mezC(p, bg, .45), N, x => contr(x, ink) >= 8), lat = hasta(a, B, x => contr(x, p2) >= 5 && contr(x, cab) >= 3), sua = hasta(mezC(ink, bg, .3), B, x => contr(x, p2) >= 6);
  return { bg, p: p1, p2, cab, acc: hasta(p, N, x => contr(x, B) >= 4.6), lat, ink, sua, lin: mezC(p2, sua, .2), neg: mezC(bg, N, .4), cam: mezC(bg, N, .25), tin: mezC(bg, N, .1) };
}
const colDeAp = ap => ap?.p ? tonos(ap) : null;
// El emblema como SVG, con los colores de quien sea
function embSVG(ap, t = colDeAp(ap)) { const c = t || { acc: '#567a1c', lat: '#e8a04c', neg: '#0a0b08' }; return ap?.e === 'foto' ? `<image href="${ap.img}" x="-48" y="-48" width="96" height="96" preserveAspectRatio="xMidYMid slice" style="clip-path:circle(50%)"/>` : (EMB[ap?.e] || EMB.orko)[1](ap?.p || c.acc, c.lat, c.neg); }
const NAPP = 'Waaagh!!'; let puesto = '', vistoIc = '';
// Pone el aspecto de quien usa el móvil. En el perfil y en las listas de otro, los colores son los suyos
function vistete() {
  let mio = S.yo ? apDe(S.yo) : null; try { if (S.yo && U.has(S.yo)) localStorage.setItem('fm-aspecto', JSON.stringify(mio)); else mio = limpiaAp(JSON.parse(localStorage.getItem('fm-aspecto') || 'null')); } catch {}
  const h = aqui(), le = h.startsWith('ejercito-') && E.get(h.slice(9)), de = h.startsWith('jugador-') ? h.slice(8) : le ? dueno(le)?.id : '', otro = U.has(de) && de !== S.yo ? apDe(de) : mio, k = JSON.stringify([mio, otro]); if (k === puesto) return; puesto = k;
  const t = colDeAp(otro), r = document.documentElement.style; for (const x of ['bg', 'p', 'p2', 'cab', 'acc', 'lat', 'ink', 'sua', 'lin', 'neg', 'cam', 'tin']) t ? r.setProperty('--' + x, t[x]) : r.removeProperty('--' + x);
  ponFondo(otro?.w); $('#emblema').innerHTML = embSVG(mio); const n = mio?.n || NAPP; $('header h1').textContent = n; if (web) document.title = n;
  for (const g of document.querySelectorAll('.medio svg')) g.innerHTML = embSVG(mio);
  const tc = $('meta[name=theme-color]'); if (tc) tc.content = t?.cab || '#3a4a1e'; if (web) iconoMovil(mio);
}
// El icono y el nombre con los que entra en la pantalla de inicio del iPhone. En Android los pone el archivo de instalación, igual para todos
async function iconoMovil(ap) {
  const k = JSON.stringify(ap); if (k === vistoIc) return; vistoIc = k; const l = $('link[rel=apple-touch-icon]'), m = $('meta[name=apple-mobile-web-app-title]'), man = $('link[rel=manifest]'); if (!l || !m) return;
  l.dataset.de ||= l.getAttribute('href'); m.content = ap?.n || NAPP; if (web.iOS && man) man.dataset.de ||= man.getAttribute('href');
  if (!ap) { l.href = l.dataset.de; if (web.iOS && man) man.href = man.dataset.de; return; }
  try {
    const t = colDeAp(ap) || { cab: '#3a4a1e' }, c = document.createElement('canvas'), x = c.getContext('2d'), im = new Image; c.width = c.height = 180; x.fillStyle = t.cab; x.fillRect(0, 0, 180, 180);
    const pleno = !ap.e || ap.e === 'foto'; im.src = !ap.e ? 'orko.webp' : ap.e === 'foto' ? ap.img : 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="-50 -50 100 100">${embSVG(ap)}</svg>`); await im.decode(); if (k !== vistoIc) return;
    pleno ? x.drawImage(im, 0, 0, 180, 180) : x.drawImage(im, 14, 14, 152, 152); l.href = c.toDataURL('image/png'); if (web.iOS && man) man.removeAttribute('href');
  } catch {}
}
async function ponAp(cambio) { const u = yo(); if (!u) return; const ap = cambio && limpiaAp({ ...apDe(u.id), ...cambio }), { ap: _, ...r } = nube.usuarios[u.id]; if (await guardar('usuarios', { ...r, id: u.id, apv: 1, ...(ap ? { ap } : {}) })) { vistete(); red(); } }
// La foto se recorta en cuadrado y se encoge para que quepa en lo que comparte el grupo
async function fotoAp(f) {
  try { const im = await createImageBitmap(f), l = Math.min(im.width, im.height), c = document.createElement('canvas'); let d = ''; for (const [z, q] of [[160, .82], [144, .7], [112, .6], [80, .5]]) { c.width = c.height = z; c.getContext('2d').drawImage(im, (im.width - l) / 2, (im.height - l) / 2, l, l, 0, 0, z, z); d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q); if (d.length < 16000) break; } if (!FOTO.test(d)) throw 0; await ponAp({ e: 'foto', img: d }); aviso('Emblema puesto'); } catch { aviso('No he podido usar esa foto. Prueba con otra'); }
}
function aspecto() {
  const ap = apDe(S.yo) || {}, d = { p: ESTILOS[0][1], a: ESTILOS[0][2], f: ESTILOS[0][3] }, c = ap.p ? ap : d, igual = e => e[1] === c.p && e[2] === c.a && e[3] === c.f;
  main.innerHTML = `<a class="btn volver" href="#ajustes">Mis ajustes</a><h2>Personaliza tu app</h2><p>Ponle nombre, colores y emblema. Los demás los ven al entrar en tu perfil; cada uno tiene los suyos.</p>
  <section class="ed"><h3>Nombre</h3><label>Cómo se llama tu app<input id="ap-n" maxlength="24" value="${esc(ap.n || '')}" placeholder="${NAPP}" autocomplete="off" enterkeyhint="done"></label><p class="nota">Por ejemplo, el nombre de tu ejército.</p></section>
  ${temasHTML()}
  <section class="ed"><h3>Colores</h3><div class="estilos" role="group" aria-label="Colores ya hechos">${ESTILOS.map((e, i) => { const t = tonos({ p: e[1], a: e[2], f: e[3] }); return `<button data-apt="${i}" aria-pressed="${igual(e)}" style="background:${t.cab};color:${t.ink};border-bottom-color:${t.lat}"><i style="background:${e[1]}"></i><i style="background:${t.lat}"></i>${esc(e[0])}</button>`; }).join('')}</div>
  <p style="margin:16px 0 6px"><b>O elige los tuyos</b></p><div class="tres">${[['p', 'Principal'], ['a', 'Detalles'], ['f', 'Fondo']].map(([k, n]) => `<label>${n}<input type="color" data-apc="${k}" value="${c[k]}"></label>`).join('')}</div><p class="nota">Si un color no deja leer bien, la app lo aclara o lo oscurece lo justo. El fondo siempre es oscuro.</p></section>
  <section class="ed"><h3>Emblema</h3><div class="embs" role="group" aria-label="Emblemas">${Object.entries(EMB).map(([k, [n]]) => `<button data-ape="${k}" aria-pressed="${(ap.e || 'orko') === k}"><svg viewBox="-50 -50 100 100" aria-hidden="true">${embSVG({ ...c, e: k })}</svg>${n}</button>`).join('')}${ap.e === 'foto' ? `<button aria-pressed="true"><svg viewBox="-50 -50 100 100" aria-hidden="true">${embSVG(ap)}</svg>Tu foto</button>` : ''}</div>
  <label class="btn" style="margin-top:12px">Usar una foto mía<input id="ap-foto" type="file" accept="image/*" class="ov"></label></section>
  ${web ? `<p class="nota">${web.puesta ? 'Si ya tenías el icono en la pantalla de inicio, ese no cambia solo.' : ''}${web.iOS ? ' Para que el icono salga con tu nombre y tu emblema, déjalo a tu gusto en Safari y después toca Compartir › Añadir a pantalla de inicio.' : ' En Android el icono de la pantalla de inicio es el de Waaagh!! para todos; por dentro, la app es la tuya.'}</p>` : ''}
  <div class="fila" style="margin-top:14px"><a class="btn pri" href="#ajustes">Listo</a>${apDe(S.yo) ? '<button id="ap-no">Volver al aspecto de Waaagh!!</button>' : ''}</div>`;
}
// Quien ya tenía aquí su ejército personal de antes de poder personalizar la app: se le pone su aspecto una sola vez, sin pedirle nada
const DEANTES = 'b24123e0a08233a577c0';
async function aspectoDeAntes() {
  const u = S.yo && nube.usuarios[S.yo]; if (!u || u.borrado || u.apv || !listo.ejercitos || !listo.usuarios || aspectoDeAntes.va || !crypto.subtle) return; aspectoDeAntes.va = 1;
  try {
    if (apDe(S.yo)) return;
    for (const e of suyosDe(S.yo)) if ([...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e.id)))].map(x => x.toString(16).padStart(2, '0')).join('').startsWith(DEANTES)) {
      const [, p, a, f] = ESTILOS[1]; if (await guardar('usuarios', { ...nube.usuarios[S.yo], id: S.yo, apv: 1, ap: { n: e.nombre.split(',')[0].slice(0, 24), p, a, f, e: 'eclipse' } })) { vistete(); repinta(); aviso('Tu app ya tiene tu nombre, tus colores y tu emblema'); } return;
    }
  } finally { aspectoDeAntes.va = 0; }
}
