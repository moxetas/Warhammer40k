// ---- Mis ajustes: se abren tocando tu nombre, arriba a la derecha. Lo de «En este móvil» va en S.aj y no se comparte; lo demás va en tu usuario
// El menú: cuatro grupos arriba y, debajo, lo que hay dentro del grupo abierto
const GRUPOS = [['Inicio', [['inicio', 'Inicio']]], ['Mi ejército', [['tropas', 'Tropas'], ['ejercitos', 'Listas'], ['miniaturas', 'Miniaturas']]], ['Batalla', [['batalla', 'Guerra'], ['combate', 'Combate suelto'], ['posibilidades', 'Posibilidades']]], ['Reglas', [['reglas', 'Normas'], ['estrategia', 'Estratagemas'], ['codex', 'Códex'], ['fichas', 'Fichas']]]], MENU = GRUPOS.slice(1).flatMap(g => g[1]), LETRA = [[1, 'Normal'], [1.12, 'Grande'], [1.25, 'Muy grande']];
const aj = () => S.aj && typeof S.aj === 'object' ? S.aj : {}, sinMenu = () => arr(aj().fuera).filter(x => MENU.some(m => m[0] === x));
const instalaHTML = () => web && !web.puesta ? `<section class="ed" style="margin-top:18px"><h3>Tenerla como una app</h3>${web.iOS ? '<p>En Safari toca el botón de compartir y elige «Añadir a pantalla de inicio». El icono ya entra con tu nombre.</p>' : `<p>${web.puede() ? 'Se instala en un momento y abre también sin conexión.' : 'En Chrome toca los tres puntos y elige «Instalar aplicación».'}</p>${web.puede() ? '<button id="instala">Instalar en este móvil</button>' : ''}`}</section>` : '';
let tabM = '', antM = '';
function pintaMenu(tab) {
  if (tab) tabM = tab; const f = sinMenu(), g = GRUPOS.find(x => x[1].some(y => y[0] === tabM)) || GRUPOS[tabM === 'mi-faccion' ? 1 : 0], ve = l => l.filter(([k]) => !f.includes(k) || k === tabM), hay = $('#nav').hidden ? [] : ve(g[1]);
  const h = GRUPOS.map(x => { const l = ve(x[1]); return l.length ? `<a href="#${l[0][0]}"${x === g ? ' aria-current="true"' : ''}>${x[0]}</a>` : ''; }).join(''), s = hay.map(([k, n]) => `<a href="#${k}"${k === tabM ? ' aria-current="page"' : ''}>${n}</a>`).join(''), S2 = $('#sub');
  S2.hidden = hay.length < 2; if (h + s === antM) return; antM = h + s; $('#nav').innerHTML = h; S2.innerHTML = s;
}
function ponAj() {
  const a = aj(), h = document.documentElement, z = LETRA.some(l => l[0] === a.z) ? a.z : 1; main.style.zoom = z === 1 ? '' : z; h.classList.toggle('sinfotos', !!a.sinf); h.classList.toggle('letra', z > 1);
  pintaMenu();
  luz();
}
// La pantalla no se apaga durante la batalla. No todos los móviles lo permiten
let abM = false, vela = null, pideV = false;
async function luz() {
  const q = !!aj().luz && aqui() === 'batalla' && !!S.bat && !S.bat.fin && !document.hidden;
  if (!q) { vela?.release().catch(() => {}); vela = null; return; } if (vela && !vela.released || pideV || !navigator.wakeLock) return;
  pideV = true; try { vela = await navigator.wakeLock.request('screen'); } catch { vela = null; } pideV = false;
}
document.addEventListener('toggle', e => { if (e.target.id === 'aj-m' && e.target.isConnected) abM = e.target.open; }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) luz(); });
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.aj, m = t.dataset.menu; if (!k && !m) return; const a = S.aj = { ...aj() };
  if (m) a.fuera = MENU.map(x => x[0]).filter(x => x === m ? !t.checked : sinMenu().includes(x)); else if (k === 'z') a.z = +t.value; else if (k === 'tam') { a.tam = S.tt = S.pre.tam = +t.value; } else if (k === 'fotos') a.sinf = !t.checked; else if (k === 'luz') a.luz = t.checked; else if (k === 'son') a.mudo = !t.checked; else if (k === 'ini') a.ini = t.value;
  persistir(); red();
});
function ajustes() {
  const u = soyYo(), ap = apDe(u.id), a = aj(), f = sinMenu(), of = suEj(u.id), l = suyosDe(u.id).filter(e => e.unidades.length && e.faccion), si = (k, on, t, n) => `<label class="sino"><input type="checkbox" data-aj="${k}" ${on ? 'checked' : ''}><span>${t}${n ? `<small>${n}</small>` : ''}</span></label>`;
  main.innerHTML = `<a class="btn volver" href="#inicio">Inicio</a><h2>Mis ajustes</h2><p class="nota" id="estado">${esc(estadoT())}</p><div class="ajs">
  <section class="ed"><h3>Mi usuario</h3><label>Mi nombre<input id="mi-nom" value="${esc(u.nombre)}" maxlength="24" autocomplete="off" enterkeyhint="done"></label><p style="margin:14px 0 0">Mi color</p><div class="colores" role="group" aria-label="Mi color">${COLORES.map((c, i) => `<button data-col="${i}" style="background:${c}" aria-pressed="${u.c === i}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
  <div class="ajl"><a href="#mi-faccion"><span>Mi facción<small>${esc(facMia() || 'Sin elegir')}</small></span></a><a href="#jugador-${esc(u.id)}"><span>Mi perfil<small>Así lo ven los demás</small></span></a></div></section>
  ${temasHTML()}
  <section class="ed"><h3>El aspecto de mi app</h3><a class="per2" href="#aspecto"><i></i><i></i><i></i><span><b>${esc(ap?.n || NAPP)}</b><small>Cambiar nombre, colores y emblema</small></span></a></section>
  <section class="ed"><h3>Mis listas</h3>${l.length ? `<label>Mi lista principal, la que ven los demás<select id="mi-ej">${l.map(e => `<option value="${esc(e.id)}" ${e === of ? 'selected' : ''}>${esc(e.nombre)}</option>`).join('')}</select></label>` : '<p>Todavía no tienes ninguna lista.</p>'}<label>Tamaño de partida habitual<select data-aj="tam">${opTam(a.tam || S.tt || 2000)}</select></label><div class="ajl"><a href="#ejercitos"><span>Ver mis listas</span></a><a href="#tropas"><span>Mi ejército</span></a></div></section>
  <section class="ed"><h3>En este móvil</h3><label>Tamaño de la letra<select data-aj="z">${LETRA.map(([v, n]) => `<option value="${v}" ${v === (a.z || 1) ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Al abrir la app, ir a<select data-aj="ini">${`<option value="">Inicio</option>${GRUPOS.slice(1).map(g => `<optgroup label="${g[0]}">${g[1].map(([v, n]) => `<option value="${v}" ${v === a.ini ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('')}`}</select></label>
  ${si('fotos', !a.sinf, 'Fotos de las miniaturas en las listas')}${navigator.wakeLock ? si('luz', a.luz, 'No apagar la pantalla durante la batalla', 'Gasta más batería') : ''}${si('son', !a.mudo, 'Sonido cuando te toca')}<button id="pruebaS">Probar el sonido</button>
  <details id="aj-m" ${abM ? 'open' : ''}><summary>Qué secciones salen en el menú${f.length ? `: ${MENU.length - f.length} de ${MENU.length}` : ''}</summary>${GRUPOS.slice(1).map(g => `<p style="margin:14px 0 0"><b>${g[0]}</b></p>${g[1].map(([k, n]) => `<label class="sino"><input type="checkbox" data-menu="${k}" ${f.includes(k) ? '' : 'checked'}><span>${n}</span></label>`).join('')}`).join('')}</details>
  ${web?.codex ? '<button id="bajacx" style="margin-top:14px">Guardar el Códex para usarlo sin conexión</button><p class="nota" id="cxprog" aria-live="polite"></p>' : ''}${Object.keys(a).length ? '<button id="aj-no" style="margin-top:14px">Volver a los ajustes de fábrica</button>' : ''}</section>
  ${web ? `<section class="ed"><h3>Mi grupo</h3>${alm?.cod ? `<p>Código: <span class="cod">${esc(alm.cod)}</span></p><p class="nota">Solo entra quien lo tenga: no lo pongáis en sitios públicos.</p><button class="pri" id="invita">Pasar el enlace a un colega</button>` : ''}<div class="fila" style="margin-top:12px"><label class="crece">${alm?.cod ? 'Pasar a otro grupo' : 'Entrar en un grupo'}: pega su enlace<input id="g-cod" autocomplete="off" autocapitalize="none" spellcheck="false"></label><button id="entraG" style="align-self:flex-end">Entrar</button>${alm?.cod ? '' : '<button id="creaG" style="align-self:flex-end">Crear un grupo</button>'}</div></section>` : ''}
  ${instalaHTML()}<button id="otroU" style="margin-top:14px">No soy ${esc(u.nombre)}: cambiar de usuario</button></div>`;
}
