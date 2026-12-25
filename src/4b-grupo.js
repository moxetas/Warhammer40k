// ---- El grupo: quién eres, quién más hay, qué batallas están en marcha y cómo se invita. Sin correo ni contraseña: basta con el nombre
const COLORES = ['#d8485a', '#c9a052', '#6aa5dc', '#7cbf83', '#b58ad6', '#e08b4c', '#5fc0b8', '#d9cdb8'], web = globalThis.PWA;
const ins = x => { const u = x && 'uid' in x ? U.get(x.uid) : x, n = u?.nombre || x?.nom; return n ? `<i class="ins" style="background:${COLORES[u?.c ?? 7]}" aria-hidden="true">${esc([...n][0].toUpperCase())}</i>` : ''; };
const soyYo = () => yo() || { id: S.yo, nombre: May(S.yo.replace(/-/g, ' ')), c: 7 }, enlaceG = () => location.origin + location.pathname + '?g=' + alm.cod;
// ¿Se sabe quién usa este móvil? Mientras no llegan los nombres del grupo se da por bueno el que tenía apuntado
const quienSoy = () => !!S.yo && (U.has(S.yo) || !listo.usuarios || !!alm?.cod && !alm.estado().dia);
const estadoT = () => { if (!alm?.red) return ''; if (!alm.cod) return 'Sin grupo: lo que hagas se queda en este móvil.'; const e = alm.estado(); return !e.n ? 'Sin conexión con el grupo. Puedes seguir: se enviará todo al volver.' : !e.dia ? 'Poniéndose al día con el grupo…' : 'Conectado con el grupo.'; };
const estadoC = () => !alm?.red ? 'ok' : !alm.cod ? 'no' : alm.estado().n ? alm.estado().dia ? 'ok' : 'va' : 'no', enLinea = id => (alm?.gente?.() || []).some(x => x.u === id);
function pintaCab() {
  vistete(); aspectoDeAntes();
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
  main.innerHTML = `<section class="entra"><h2>¿Quién eres?</h2><p>Pon tu nombre o tu nick y ya estás dentro. Sin correo ni contraseña.</p>
  ${l.length ? `<p class="nota">Si ya habías entrado, toca tu nombre:</p><div class="gentes">${l.sort((a, b) => (b.id === q) - (a.id === q)).map(u => `<button data-soy="${esc(u.id)}" class="${u.id === q ? 'pri' : ''}">${ins(u)}${esc(u.nombre)}</button>`).join('')}</div>` : ''}<p class="nota" id="busca">${esp ? 'Buscando a los del grupo…' : ''}</p>
  <div class="fila"><label class="crece">Soy nuevo, me llamo<input id="nu-nom" maxlength="24" autocomplete="nickname" autocapitalize="words" enterkeyhint="go"></label><button class="pri" id="nuevoU" style="align-self:flex-end">Entrar</button></div></section>`;
}
function entradaG() {
  main.innerHTML = `<section class="entra"><h2>Tu grupo</h2><p>Todos los que entran con el mismo código van sincronizados: ven los ejércitos de los demás y siguen la misma partida.</p>
  <div class="fila"><label class="crece">Código del grupo, o el enlace que te han pasado<input id="g-cod" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go"></label><button class="pri" id="entraG" style="align-self:flex-end">Entrar</button></div>
  <h3 style="margin-top:26px">¿Eres el primero?</h3><p class="nota">Crea el grupo y pasa el código a los demás.</p><div class="fila"><button id="creaG">Crear un grupo</button><button id="sinG">Usarla sin grupo</button></div></section>`;
}
const codDe = t => { t = String(t).trim().replace(/^waaagh[!\s-]*(?=\S)/i, 'waaagh-').replace(/^([a-z0-9]+(?:[ -]+[a-z0-9]+)*)$/i, x => x.replace(/[ -]+/g, '-')); const m = String(t).trim().match(/[?&]g=([a-z0-9-]{8,60})/i) || String(t).trim().match(/^([a-z0-9-]{8,60})$/i); return m ? m[1].toLowerCase() : ''; };
const aGrupo = cod => { persistir(); location.href = `${location.pathname}?g=${cod}${S.yo ? '&yo=' + encodeURIComponent(S.yo) : ''}#inicio`; };
async function nuevoUsuario() {
  const n = $('#nu-nom').value.trim(); if (!n) return aviso('Escribe tu nombre'); const id = slug(n).slice(0, 32) || 'j-' + Date.now().toString(36); if (U.has(id)) return aviso(`Ya hay alguien que se llama ${U.get(id).nombre}. Si eres tú, toca tu nombre; si no, ponte otro`);
  const usa = miembros().map(u => u.c), c = COLORES.findIndex((x, i) => !usa.includes(i)); if (await guardar('usuarios', { id, nombre: n, c: c < 0 ? miembros().length % 8 : c, alta: Date.now() })) { soy(id); location.hash = 'mi-faccion'; }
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
      const ap = limpiaAp(o.ap), yoU = nube.usuarios[S.yo]; if (ap && yoU && !apDe(S.yo) && !await guardar('usuarios', { ...yoU, id: S.yo, ap })) return;
      localStorage.removeItem('fm-mio'); vistete(); repinta(); aviso(`${txt(o.n)}: ya lo tienes aquí, con tus ejércitos y tus colores`);
    } catch { aviso('No he podido traer tus ejércitos. Vuelve a abrir tu enlace'); }
  }, 500);
}

// ---- Tu facción: lo primero que se pregunta al entrar, para enseñar solo sus unidades
const facMia = () => facsF().includes(soyYo().fac) ? soyYo().fac : '';
function miFaccion() {
  const f = facMia(); main.innerHTML = `<div class="pasos" aria-hidden="true"><i class="ya"></i><i class="ya"></i><i></i></div><h2>¿Qué facción llevas?</h2><p class="nota">Luego apuntas tus unidades. Si juegas con varias, empieza por la principal: puedes añadir de las demás cuando quieras.</p>
  ${FAMS.map(g => { const l = facsF().filter(x => familia(x) === g); return l.length ? `<h3 style="margin-top:20px">${g}</h3><div class="rej cor">${l.map(x => `<button data-mia="${esc(x)}" ${x === f ? 'style="border-color:var(--lat)"' : ''}><b>${esc(x === MAR ? 'Marines Espaciales, sin capítulo' : nomFac(x))}</b></button>`).join('')}</div>` : ''; }).join('')}<div class="fila" style="margin-top:22px"><a class="btn" href="#inicio">${f ? 'Dejarla como está' : 'Ahora no'}</a></div>`;
}
async function ponFac(x) { const u = yo(); if (!u) return; if (!await guardar('usuarios', { ...nube.usuarios[u.id], id: u.id, fac: x })) return; Object.assign(S, { mf: x, cf: x, mt: 'anadir', mq: '' }); location.hash = 'miniaturas'; }

// ---- Inicio
const facsDe = uid => { const m = new Map(); for (const [f, n] of Object.entries(colDe(uid))) { const x = F.get(f); if (x) m.set(x.faccion, (m.get(x.faccion) || 0) + ptsCol(x, n)); } return [...m].sort((a, b) => b[1] - a[1]); };
const resumenU = uid => { const f = facsDe(uid), e = suyosDe(uid).length, p = f.reduce((s, x) => s + x[1], 0); return [p && `${mil(p)} puntos en miniaturas (${f.slice(0, 2).map(x => x[0]).join(', ')}${f.length > 2 ? ` y ${f.length - 2} más` : ''})`, uid === S.yo && e && uno(e, 'lista', 'listas')].filter(Boolean).join(' · ') || (U.get(uid)?.fac ? `Lleva ${U.get(uid).fac}` : 'Todavía no ha apuntado nada'); };
// Con emblema propio se ve su emblema; si no, su letra
const insE = u => { const ap = apDe(u.id); return ap?.e ? `<svg class="ins" viewBox="-50 -50 100 100" aria-hidden="true" style="background:${colDeAp(ap)?.cab || 'var(--cab)'}">${embSVG(ap)}</svg>` : ins(u); };
const genteHTML = () => miembros().map(u => `<a class="pers" href="#jugador-${esc(u.id)}">${insE(u)}<span><b>${esc(u.nombre)}${u.id === S.yo ? ' (tú)' : ''}</b><small>${esc([apDe(u.id)?.n, resumenU(u.id)].filter(Boolean).join(' · '))}</small></span>${u.id === S.yo || enLinea(u.id) ? '<em>conectado</em>' : ''}</a>`).join('');
function inicio() {
  const u = soyYo(), l = batsDe(false), mis = Object.values(colDe(u.id)).reduce((s, n) => s + n, 0), pts = facsDe(u.id).reduce((s, x) => s + x[1], 0), ej = suyosDe(u.id);
  main.innerHTML = `<h2>Hola, ${esc(u.nombre)}</h2><p class="nota" id="estado">${esc(estadoT())}</p>
  ${l.length ? `<h3 style="margin-top:14px">Batallas en marcha</h3><div class="tbs">${l.map(tarjetaB).join('')}</div>` : ''}
  <a class="gr1" href="#${mis || facMia() ? 'miniaturas' : 'mi-faccion'}"><span><b>${mis || facMia() ? `Mi ejército${facMia() || facsDe(u.id)[0] ? ': ' + esc(facMia() || facsDe(u.id)[0][0]) : ''}` : 'Monta tu ejército'}</b><small>${mis ? `${uno(mis, 'miniatura', 'miniaturas')}. Qué comprar y cómo potenciarlo` : facMia() ? 'Apunta las unidades que ya tienes' : 'Elige facción y apunta las unidades que ya tienes'}</small></span>${mis ? `<span class="n">${mil(pts)}<small>puntos</small></span>` : ''}</a>
  <div class="rej ini"><a href="#ejercitos"><b>Listas para jugar</b><small>${ej.length ? `Tienes ${ej.length}` : 'Haz una con tus unidades'}</small></a><a href="#batalla"><b>Nueva batalla</b><small>Tu ejército contra el de otro, turno a turno</small></a><a href="#combate"><b>Una unidad contra otra</b><small>Qué dados tienen que salir, sin empezar batalla</small></a></div>
  <a class="per2" href="#aspecto"><i></i><i></i><i></i><span><b>Personaliza tu app</b><small>${apDe(u.id) ? 'Cambia el nombre, los colores o el emblema' : 'Ponle tu nombre, tus colores y tu emblema'}</small></span></a>
  <h3 style="margin-top:26px">${alm?.cod ? 'Vuestro grupo' : 'Jugadores'}</h3><div id="gente">${genteHTML()}</div>
  ${alm?.cod ? `<div class="fila" style="margin-top:12px"><button class="pri" id="invita">Pasar el enlace a un colega</button></div><p class="nota">O que abran la app y pongan este código: <span class="cod">${esc(alm.cod)}</span></p>` : ''}
  ${web && !web.puesta ? `<section class="ed" style="margin-top:18px"><h3>Tenerla como una app</h3>${web.iOS ? '<p>En Safari toca el botón de compartir y elige «Añadir a pantalla de inicio». El icono ya entra con tu nombre.</p>' : `<p>${web.puede() ? 'Se instala en un momento y abre también sin conexión.' : 'En Chrome toca los tres puntos y elige «Instalar aplicación».'}</p>${web.puede() ? '<button id="instala">Instalar en este móvil</button>' : ''}`}</section>` : ''}
  <details class="ed" id="ajG" style="margin-top:10px"><summary>Ajustes</summary><label>Tu nombre<input id="mi-nom" value="${esc(u.nombre)}" maxlength="24" autocomplete="off"></label><div class="colores" role="group" aria-label="Tu color">${COLORES.map((c, i) => `<button data-col="${i}" style="background:${c}" aria-pressed="${u.c === i}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
  <div class="fila" style="margin-top:12px"><a class="btn" href="#mi-faccion">Cambiar mi facción</a><button id="otroU">No soy ${esc(u.nombre)}: cambiar</button>${web?.codex ? '<button id="bajacx">Guardar el Códex para usarlo sin conexión</button>' : ''}</div><p class="nota" id="cxprog" aria-live="polite"></p>
  ${web ? `${alm?.cod ? `<p class="nota">Código del grupo: <b>${esc(alm.cod)}</b>. Solo entra quien lo tenga: no lo pongáis en sitios públicos.</p>` : ''}<div class="fila"><label class="crece">${alm?.cod ? 'Pasar a otro grupo' : 'Entrar en un grupo'}: pega su enlace<input id="g-cod" autocomplete="off" autocapitalize="none" spellcheck="false"></label><button id="entraG" style="align-self:flex-end">Entrar</button>${alm?.cod ? '' : '<button id="creaG" style="align-self:flex-end">Crear un grupo</button>'}</div>` : ''}</details>`;
}
const perfCab = u => { const ap = apDe(u.id); return ap?.e || ap?.n ? `<div class="perf"><svg viewBox="-50 -50 100 100" aria-hidden="true">${embSVG(ap)}</svg><div><h2>${esc(ap.n || u.nombre)}</h2>${ap.n ? `<b>${esc(u.nombre)}</b>` : ''}</div></div>` : `<h2>${ins(u)}${esc(u.nombre)}</h2>`; };
function jugador(id) {
  const u = U.get(id); if (!u) return main.innerHTML = '<p>Esa persona no está en el grupo.</p><a href="#inicio">Volver al inicio</a>'; const e = suyosDe(id), c = Object.entries(colDe(id)).filter(([f]) => F.has(f)), g = new Map(); for (const [f, n] of c) { const x = F.get(f); g.set(x.faccion, [...(g.get(x.faccion) || []), [x, n]]); }
  main.innerHTML = `<a class="btn volver" href="#inicio">Inicio</a>${perfCab(u)}<p class="nota">${esc(resumenU(id))}</p>${ense(id)}${id === S.yo ? '<p class="nota">Así ven tu perfil los demás. <a href="#ejercitos">Cambiar mi lista oficial</a></p>' : ''}
  <h3 style="margin-top:22px">Sus miniaturas</h3>${g.size ? [...g].map(([k, l]) => `<section class="fase"><h3><span>${esc(k)}</span><span>${mil(l.reduce((s, [x, n]) => s + ptsCol(x, n), 0))}</span></h3>${l.sort((a, b) => Col.compare(a[0].nombre, b[0].nombre)).map(([x, n]) => `<div class="arma">${miniF(x)}<div><b><a href="#ficha-${esc(x.id)}">${esc(x.nombre)}</a></b></div><span class="qd">${n}<small>${mil(ptsCol(x, n))} puntos</small></span></div>`).join('')}</section>`).join('') : '<p class="nota">Todavía no ha apuntado ninguna.</p>'}
  ${id === S.yo || e.length || c.length ? '' : '<button id="quitaU" style="margin-top:24px">Quitar del grupo</button>'}`;
}
// Lo primero que se ve de alguien: el ejército que ha elegido enseñar y cómo lo tiene repartido
function ense(id) {
  const e = suEj(id), t = e ? null : todoJ(id); if (!e && !t) return ''; const sg = e?.unidades.find(u => u.k === e.sg);
  return e ? `<h3>${id === S.yo ? 'Mi lista oficial' : 'Su lista oficial'}: ${esc(e.nombre)}</h3><p class="nota">${esc([e.faccion, e.dest?.length && `Destacamento: ${e.dest.join(' y ')}`, sg && `Señor de la Guerra: ${nomF(sg.f)}`].filter(Boolean).join(' · '))}</p>${repartoHTML(e)}<a class="btn" style="margin-top:10px" href="#ejercito-${esc(e.id)}">Ver la lista entera</a>` : `<h3>Todo lo que tiene, junto</h3><p class="nota">Todavía no ha hecho una lista.</p>${repartoHTML(t, t.tam, 1)}`;
}
const ejCard = (e, of) => `<a href="#ejercito-${esc(e.id)}"${of === true ? ' class="ofi"' : ''}>${of === true ? '<em>Oficial</em>' : ''}<b>${esc(e.nombre)}</b><small>${esc([e.faccion, `${mil(total(e))} de ${mil(e.tam || 2000)} puntos`].filter(Boolean).join(' · '))}</small></a>`;
async function invitar() { const url = enlaceG(), d = { title: 'Waaagh!!', text: 'Entra en nuestro grupo de Warhammer 40,000:', url }; try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e?.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); aviso('Enlace copiado: pégalo en WhatsApp'); } catch { prompt('Copia este enlace y pásalo:', url); } }

// ---- Repintar cuando llega algo de otro móvil, sin estorbar a quien está escribiendo
// tocaT: hay un dedo puesto; si se repinta entre que toca y suelta, el botón cambia y el toque se pierde
let selT = 0, tocaT = 0, luego = false; addEventListener('pointerdown', () => { tocaT = Date.now(); }, true); for (const t of ['click', 'pointercancel']) addEventListener(t, () => setTimeout(() => { tocaT = 0; }), true); for (const t of ['pointerdown', 'focusin']) document.addEventListener(t, e => { if (e.target.tagName === 'SELECT') selT = Date.now(); }); for (const t of ['change', 'focusout']) document.addEventListener(t, e => { if (e.target.tagName === 'SELECT') selT = 0; });
const escribe = () => { const t = document.activeElement; if (Date.now() - eligeFoto < 90000 && $('input[type=file]')) return true; return t?.tagName === 'TEXTAREA' || t?.tagName === 'INPUT' && t.type !== 'checkbox' ? !quienSoy() || t.value !== t.defaultValue || Date.now() - tocaT < 700 : Date.now() - selT < 12000 || Date.now() - tocaT < 700; };
const repinta = () => { if (/^(editar|nueva)/.test(aqui()) || escribe()) luego = true; else { luego = false; red(); } }; setInterval(() => { if (luego && !escribe() && !/^(editar|nueva)/.test(aqui())) repinta(); }, 600);
