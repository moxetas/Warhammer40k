// ---- El grupo: quién eres, quién más hay, qué batallas están en marcha y cómo se invita. Sin correo ni contraseña: basta con el nombre
const COLORES = ['#d8485a', '#c9a052', '#6aa5dc', '#7cbf83', '#b58ad6', '#e08b4c', '#5fc0b8', '#d9cdb8'], web = globalThis.PWA;
const ins = x => { const u = x && 'uid' in x ? U.get(x.uid) : x, n = u?.nombre || x?.nom; return n ? `<i class="ins" style="background:${COLORES[u?.c ?? 7]}" aria-hidden="true">${esc([...n][0].toUpperCase())}</i>` : ''; };
const soyYo = () => yo() || { id: S.yo, nombre: May(S.yo.replace(/-/g, ' ')), c: 7 }, enlaceG = () => location.origin + location.pathname + '?g=' + alm.cod;
// ¿Se sabe quién usa este móvil? Mientras no llegan los nombres del grupo se da por bueno el que tenía apuntado
const quienSoy = () => !!S.yo && (U.has(S.yo) || !listo.usuarios || !!alm?.cod && !alm.estado().dia);
const estadoT = () => { if (!alm?.red) return ''; if (!alm.cod) return 'Sin grupo: lo que hagas se queda en este móvil.'; const e = alm.estado(); return !e.n ? 'Sin conexión con el grupo. Puedes seguir: se enviará todo al volver.' : !e.dia ? 'Poniéndose al día con el grupo…' : 'Conectado con el grupo.'; };
const estadoC = () => !alm?.red ? 'ok' : !alm.cod ? 'no' : alm.estado().n ? alm.estado().dia ? 'ok' : 'va' : 'no', enLinea = id => (alm?.gente?.() || []).some(x => x.u === id);
function pintaCab() {
  const q = $('#quien'); if (q) { q.hidden = !quienSoy(); if (quienSoy()) q.innerHTML = `${ins(soyYo())}<span>${esc(soyYo().nombre)}</span><i class="luz ${estadoC()}"></i><span class="ov">${esc(estadoT())}</span>`; }
  const e = $('#estado'); if (e) e.textContent = estadoT(); const g = $('#gente'); if (g) g.innerHTML = genteHTML(); const s = $('#siguen'); if (s && S.bat) s.textContent = siguenT(); llamada();
}
// Le dice al grupo quién usa este móvil y qué batalla mira
function dondeYo() {
  alm?.yo?.({ u: S.yo, b: S.bat && !S.bat.fin ? S.bid : '' });
  // En iPhone, el icono de la pantalla de inicio abre la dirección que se estaba viendo: lleva dentro el grupo y el nombre
  if (web?.iOS && !web.puesta && alm?.cod && S.yo) try { history.replaceState(history.state, '', `?g=${alm.cod}&yo=${encodeURIComponent(S.yo)}${location.hash}`); } catch {}
}
// Alguien ha empezado una batalla contigo
function llamada() {
  const q = $('#llama'); if (!q) return; const b = quienSoy() && batsDe(false).find(b => b.id !== S.bid && soyJ(b) >= 0 && Red.hace(b.t) < 6 * 3600e3 && !(S.dichas || []).includes(b.id)); q.hidden = !b;
  if (b) q.innerHTML = `<span>${esc(b.j[1 - soyJ(b)].nom)} tiene una batalla en marcha contigo.</span><button class="pri" data-bt="${esc(b.id)}">Entrar</button><button data-nobt="${esc(b.id)}">Ahora no</button>`;
}

// ---- Entrar
function entraU() {
  if (alm?.red && !alm.cod && !S.sinG && web) return entradaG();
  const l = miembros(), q = new URLSearchParams(location.search).get('yo'), esp = alm?.cod && !alm.estado().dia;
  main.innerHTML = `<section class="entra"><h2>¿Quién eres?</h2><p>Ponte un nombre y ya estás dentro. Sin correo ni contraseña.</p>
  ${l.length ? `<p class="nota">Si ya habías entrado, toca tu nombre:</p><div class="gentes">${l.sort((a, b) => (b.id === q) - (a.id === q)).map(u => `<button data-soy="${esc(u.id)}" class="${u.id === q ? 'pri' : ''}">${ins(u)}${esc(u.nombre)}</button>`).join('')}</div>` : ''}<p class="nota" id="busca">${esp ? 'Buscando a los del grupo…' : ''}</p>
  <div class="fila"><label class="crece">Soy nuevo, me llamo<input id="nu-nom" maxlength="24" autocomplete="nickname" autocapitalize="words" enterkeyhint="go"></label><button class="pri" id="nuevoU" style="align-self:flex-end">Entrar</button></div></section>`;
}
function entradaG() {
  main.innerHTML = `<section class="entra"><h2>Tu grupo</h2><p>Los móviles del mismo grupo ven los mismos ejércitos y siguen las mismas partidas.</p>
  <div class="fila"><label class="crece">¿Te han pasado un enlace? Pégalo aquí<input id="g-cod" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go"></label><button class="pri" id="entraG" style="align-self:flex-end">Entrar</button></div>
  <h3 style="margin-top:26px">¿Eres el primero?</h3><p class="nota">Crea el grupo y pasa el enlace a los demás.</p><div class="fila"><button id="creaG">Crear un grupo</button><button id="sinG">Usarla sin grupo</button></div></section>`;
}
const codDe = t => { const m = String(t).trim().match(/[?&]g=([a-z0-9-]{8,60})/i) || String(t).trim().match(/^([a-z0-9-]{8,60})$/i); return m ? m[1].toLowerCase() : ''; };
const aGrupo = cod => { persistir(); location.href = `${location.pathname}?g=${cod}${S.yo ? '&yo=' + encodeURIComponent(S.yo) : ''}#inicio`; };
async function nuevoUsuario() {
  const n = $('#nu-nom').value.trim(); if (!n) return aviso('Escribe tu nombre'); const id = slug(n).slice(0, 32) || 'j-' + Date.now().toString(36); if (U.has(id)) return aviso(`Ya hay alguien que se llama ${U.get(id).nombre}. Si eres tú, toca tu nombre; si no, ponte otro`);
  const usa = miembros().map(u => u.c), c = COLORES.findIndex((x, i) => !usa.includes(i)); if (await guardar('usuarios', { id, nombre: n, c: c < 0 ? miembros().length % 8 : c, alta: Date.now() })) soy(id);
}
function soy(id) { S.yo = id; S.pre.j = [id, '']; persistir(); dondeYo(); pintaCab(); if (location.hash === '#inicio' || !location.hash) ir(); else location.hash = 'inicio'; }

// ---- Lo de una sola persona (sus ejércitos y sus fichas caseras) no viene con la app: está cifrado y se abre con el código de su enlace (?mio=…)
function traeMio() {
  let cod = ''; try { cod = web && localStorage.getItem('fm-mio') || ''; } catch {} if (!cod) return;
  const mira = setInterval(async () => {
    if (!S.yo || !U.has(S.yo) || !listo.fichas || !listo.ejercitos || escribe()) return; clearInterval(mira);
    try {
      const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), r = await fetch(`personal/${hex(await crypto.subtle.digest('SHA-256', enc.encode(cod + '/archivo'))).slice(0, 16)}.bin`);
      if (r.status === 404) { localStorage.removeItem('fm-mio'); return aviso('Ese código personal no existe'); } if (!r.ok) return;
      const b = new Uint8Array(await r.arrayBuffer()), k = await crypto.subtle.importKey('raw', enc.encode(cod), 'PBKDF2', false, ['deriveKey']), c = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('personal/1'), iterations: 200000 }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, c, b.slice(12))));
      // Lo que ya esté en el grupo no se toca: puede llevar cambios
      for (const f of arr(o.fichas)) if (!nube.fichas[f.id] && !await guardar('fichas', f)) return;
      for (const e of arr(o.ejercitos)) if (!nube.ejercitos[e.id] && !await guardar('ejercitos', { ...e, uid: S.yo, jugador: soyYo().nombre })) return;
      localStorage.removeItem('fm-mio'); repinta(); aviso(`${txt(o.n)}: ya tienes aquí tus ejércitos`);
    } catch { aviso('No he podido traer tus ejércitos. Vuelve a abrir tu enlace'); }
  }, 500);
}

// ---- Inicio
const facsDe = uid => { const m = new Map(); for (const [f, n] of Object.entries(colDe(uid))) { const x = F.get(f); if (x) m.set(x.faccion, (m.get(x.faccion) || 0) + ptsCol(x, n)); } return [...m].sort((a, b) => b[1] - a[1]); };
const resumenU = uid => { const f = facsDe(uid), e = suyosDe(uid).length, p = f.reduce((s, x) => s + x[1], 0); return [p && `${mil(p)} puntos en miniaturas (${f.slice(0, 2).map(x => x[0]).join(', ')}${f.length > 2 ? ` y ${f.length - 2} más` : ''})`, e && uno(e, 'ejército', 'ejércitos')].filter(Boolean).join(' · ') || 'Todavía no ha apuntado nada'; };
const genteHTML = () => miembros().map(u => `<a class="pers" href="#jugador-${esc(u.id)}">${ins(u)}<span><b>${esc(u.nombre)}${u.id === S.yo ? ' (tú)' : ''}</b><small>${esc(resumenU(u.id))}</small></span>${u.id === S.yo || enLinea(u.id) ? '<em>conectado</em>' : ''}</a>`).join('');
function inicio() {
  const u = soyYo(), l = batsDe(false), mis = Object.values(colDe(u.id)).reduce((s, n) => s + n, 0), pts = facsDe(u.id).reduce((s, x) => s + x[1], 0), ej = suyosDe(u.id);
  main.innerHTML = `<h2>Hola, ${esc(u.nombre)}</h2><p class="nota" id="estado">${esc(estadoT())}</p>
  ${l.length ? `<h3 style="margin-top:14px">Batallas en marcha</h3><div class="tbs">${l.map(tarjetaB).join('')}</div>` : ''}
  <div class="rej ini"><a href="#miniaturas"><b>Mis miniaturas</b><small>${mis ? `${uno(mis, 'miniatura', 'miniaturas')}, ${mil(pts)} puntos` : 'Apunta lo que tienes y te digo qué te falta'}</small></a><a href="#ejercitos"><b>Ejércitos</b><small>${ej.length ? `Tienes ${ej.length}` : 'Haz el tuyo'}</small></a><a href="#batalla"><b>Nueva batalla</b><small>Tu ejército contra el de otro, turno a turno</small></a><a href="#combate"><b>Una unidad contra otra</b><small>Qué dados tienen que salir, sin empezar batalla</small></a></div>
  <h3 style="margin-top:26px">${alm?.cod ? 'Vuestro grupo' : 'Jugadores'}</h3><div id="gente">${genteHTML()}</div>
  ${alm?.cod ? `<div class="fila" style="margin-top:12px"><button class="pri" id="invita">Pasar el enlace a un colega</button></div>` : ''}
  ${web && !web.puesta ? `<section class="ed" style="margin-top:18px"><h3>Tenerla como una app</h3>${web.iOS ? '<p>En Safari toca el botón de compartir y elige «Añadir a pantalla de inicio». El icono ya entra con tu nombre.</p>' : `<p>${web.puede() ? 'Se instala en un momento y abre también sin conexión.' : 'En Chrome toca los tres puntos y elige «Instalar aplicación».'}</p>${web.puede() ? '<button id="instala">Instalar en este móvil</button>' : ''}`}</section>` : ''}
  <details class="ed" id="ajG" style="margin-top:10px"><summary>Ajustes</summary><label>Tu nombre<input id="mi-nom" value="${esc(u.nombre)}" maxlength="24" autocomplete="off"></label><div class="colores" role="group" aria-label="Tu color">${COLORES.map((c, i) => `<button data-col="${i}" style="background:${c}" aria-pressed="${u.c === i}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
  <div class="fila" style="margin-top:12px"><button id="otroU">No soy ${esc(u.nombre)}: cambiar</button>${web?.codex ? '<button id="bajacx">Guardar el Códex para usarlo sin conexión</button>' : ''}</div><p class="nota" id="cxprog" aria-live="polite"></p>
  ${web ? `${alm?.cod ? `<p class="nota">Código del grupo: <b>${esc(alm.cod)}</b>. Solo entra quien lo tenga: no lo pongáis en sitios públicos.</p>` : ''}<div class="fila"><label class="crece">${alm?.cod ? 'Pasar a otro grupo' : 'Entrar en un grupo'}: pega su enlace<input id="g-cod" autocomplete="off" autocapitalize="none" spellcheck="false"></label><button id="entraG" style="align-self:flex-end">Entrar</button>${alm?.cod ? '' : '<button id="creaG" style="align-self:flex-end">Crear un grupo</button>'}</div>` : ''}</details>`;
}
function jugador(id) {
  const u = U.get(id); if (!u) return main.innerHTML = '<p>Esa persona no está en el grupo.</p><a href="#inicio">Volver al inicio</a>'; const e = suyosDe(id), c = Object.entries(colDe(id)).filter(([f]) => F.has(f)), g = new Map(); for (const [f, n] of c) { const x = F.get(f); g.set(x.faccion, [...(g.get(x.faccion) || []), [x, n]]); }
  main.innerHTML = `<a class="btn volver" href="#inicio">Inicio</a><h2>${ins(u)}${esc(u.nombre)}</h2><p class="nota">${esc(resumenU(id))}</p><h3>Sus ejércitos</h3>${e.length ? `<div class="rej">${e.map(ejCard).join('')}</div>` : '<p class="nota">Todavía no tiene ninguno.</p>'}
  <h3 style="margin-top:22px">Sus miniaturas</h3>${g.size ? [...g].map(([k, l]) => `<section class="fase"><h3><span>${esc(k)}</span><span>${mil(l.reduce((s, [x, n]) => s + ptsCol(x, n), 0))}</span></h3>${l.sort((a, b) => Col.compare(a[0].nombre, b[0].nombre)).map(([x, n]) => `<div class="arma"><div><b><a href="#ficha-${esc(x.id)}">${esc(x.nombre)}</a></b></div><span class="qd">${n}<small>${mil(ptsCol(x, n))} puntos</small></span></div>`).join('')}</section>`).join('') : '<p class="nota">Todavía no ha apuntado ninguna.</p>'}
  ${id === S.yo ? '' : '<button id="quitaU" style="margin-top:24px">Quitar del grupo</button>'}`;
}
const ejCard = e => `<a href="#ejercito-${esc(e.id)}"><b>${esc(e.nombre)}</b><small>${esc([e.faccion, `${mil(total(e))} de ${mil(e.tam || 2000)} puntos`].filter(Boolean).join(' · '))}</small></a>`;
async function invitar() { const url = enlaceG(), d = { title: 'Batallas 40k', text: 'Entra en nuestro grupo de Warhammer 40,000:', url }; try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e?.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); aviso('Enlace copiado: pégalo en WhatsApp'); } catch { prompt('Copia este enlace y pásalo:', url); } }

// ---- Repintar cuando llega algo de otro móvil, sin estorbar a quien está escribiendo
let selT = 0, luego = false; for (const t of ['pointerdown', 'focusin']) document.addEventListener(t, e => { if (e.target.tagName === 'SELECT') selT = Date.now(); }); for (const t of ['change', 'focusout']) document.addEventListener(t, e => { if (e.target.tagName === 'SELECT') selT = 0; });
const escribe = () => { const t = document.activeElement; return t?.tagName === 'TEXTAREA' || t?.tagName === 'INPUT' && t.type !== 'checkbox' ? t.value !== t.defaultValue : Date.now() - selT < 12000; };
const repinta = () => { if (/^(editar|nueva)/.test(aqui()) || escribe()) luego = true; else { luego = false; red(); } }; setInterval(() => { if (luego && !escribe() && !/^(editar|nueva)/.test(aqui())) repinta(); }, 600);
