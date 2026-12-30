// ---- Estrategia
function estrategia() {
  const r = base.reglas, sin = facsF().filter(x => !facDe(x) && !CAPITULOS.includes(x)).map(x => ({ id: slug(x), nombre: x, regla: [], dest: [] })), con = base.facciones.filter(f => f.regla.length), facs = [...con, ...base.facciones.filter(f => !f.regla.length), ...sin]; if (!facs.some(f => f.id === S.est)) S.est = facs[0]?.id;
  const op = x => `<option value="${esc(x.id)}" ${x.id === S.est ? 'selected' : ''}>${esc(x.nombre)}</option>`;
  const f = facs.find(x => x.id === S.est), ps = t => String(t || '').split('\n').filter(Boolean).map(x => `<p>${esc(x)}</p>`).join(''), reg = (t, s, d) => `<details class="regla"><summary>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</summary>${d}</details>`, es = x => `<p><b>${esc(conES(x))}, ${pmT(x.c)}.</b> ${x.cu ? `<i class="cuando">${esc(x.cu)}.</i> ` : ''}${x.ob ? `<i class="cuando">${esc(x.ob)}.</i> ` : ''}${esc(x.t)}</p>`, mj = x => `<p><b>${esc(conES(x))}, ${ptsT(x.p)}.</b> ${x.qn ? `<i class="cuando">${esc(x.qn)}.</i> ` : ''}${x.cu ? `<i class="cuando">${esc(x.cu)}.</i> ` : ''}${esc(x.t)}</p>`, nt = l => l?.length ? l.map(x => `<p><b>${esc(x.n)}.</b> ${esc(x.t)}</p>`).join('') : '', h = t => `<h3 style="margin-top:22px">${t}</h3>`;
  main.innerHTML = `<h2>Estratagemas y destacamentos</h2>${facs.length ? `<label style="max-width:380px">Facción<select id="est"><optgroup label="Con sus reglas">${con.map(op).join('')}</optgroup><optgroup label="Solo fichas, de momento">${facs.slice(con.length).map(op).join('')}</optgroup></select></label>` : ''}
  ${f && !f.regla.length ? '<p class="tir">De esta facción hay perfiles, armas y puntos, pero todavía no la regla del ejército, los destacamentos ni las estratagemas. Mientras tanto juega con las estratagemas de todos.</p>' : f ? `${h('Regla del ejército')}${f.regla.map(x => reg(x.n, x.cu || '', ps(x.t) + (/doctrina|órdenes/i.test(x.n) ? nt(f.doct) + nt(f.ord) : ''))).join('')}${f.nota ? `<p class="nota">${esc(f.nota)}</p>` : ''}${f.guia ? '<p class="nota">Son resúmenes hechos con otras palabras, no el texto oficial. Cada destacamento lleva el enlace a su fuente.</p>' : ''}${h('Destacamentos')}${f.dest.map(d => reg(d.n, [d.es, pdT(d), d.disp, d.et && `etiqueta ${d.et}`, d.estr?.length && uno(d.estr.length, 'estratagema', 'estratagemas')].filter(Boolean).join(' · '), ps(d.t) + nt(d.ord) + (d.cons ? `<p class="consejo"><b>Consejo.</b> ${esc(d.cons)}</p>` : '') + (d.nota ? `<p class="nota">${esc(d.nota)}</p>` : '') + (d.mejoras?.length ? `<h3>Mejoras</h3>${d.mejoras.map(mj).join('')}` : '') + (d.estr?.length ? `<h3>Estratagemas</h3>${d.estr.map(es).join('')}` : '') + (d.of ? `<p class="nota">${esc(d.of)}</p>` : '') + (d.web ? `<p class="nota"><a href="${esc(d.web)}" target="_blank" rel="noopener noreferrer">Ver la fuente</a></p>` : ''))).join('')}` : ''}
  ${h('Estratagemas de todos')}${(r.basicas || []).map(x => reg(`${x.n}, ${x.c} PM`, x.cu, ps(x.t))).join('')}${h('Mezclar ejércitos')}${(r.alianzas || []).map(x => reg(x.n, x.s, ps(x.t))).join('')}
  ${h('Tamaños de partida')}<table class="stack"><thead><tr><th>Tamaño</th><th class="n">Puntos</th><th class="n">Destacamentos</th><th class="n">Mejoras</th><th class="n">Misma unidad</th><th class="n">Aliados</th></tr></thead><tbody>${(r.tamanos || []).map(x => `<tr><td>${esc(x.n)}</td>${[['Puntos', mil(x.p)], ['Destacamentos', x.d ? '1' : `${x.pd} PD`], ['Mejoras', x.mej], ['Misma unidad', x.rep], ['Aliados', `${x.ali} puntos`]].map(([l, v]) => `<td class="n" data-l="${l}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
  ${r.mision ? h('Misión: ' + esc(r.mision.n)) + r.mision.t.map(x => `<p class="tx">${esc(x)}</p>`).join('') : ''}${r.glosario?.length ? h('Palabras de las reglas') + `<details class="regla"><summary>Ver las ${r.glosario.length}</summary>${r.glosario.map(x => `<p><b>${esc(x.n)}.</b> ${esc(x.t)}</p>`).join('')}</details>` : ''}${r.fuente ? `<p class="nota">${esc(r.fuente)}</p>` : ''}`;
}

// ---- Navegación
const RES = [['jugador-', jugador, 'inicio'], ['ficha-', ficha, 'fichas'], ['editar-', editor, 'fichas'], ['ejercito-', ejercito, 'ejercitos'], ['codex-', libro, 'codex'], ['unidad-', unidad, 'codex'], ['pagina-', pagina, 'codex'], ['regla-', capitulo, 'reglas']], VIS = { inicio, aspecto, ajustes, 'mi-faccion': miFaccion, tropas, miniaturas, batalla, combate, posibilidades, fichas, codex, oficiales, ejercitos, estrategia, misiones, reglas: guia, 'nueva-ficha': () => editor('') };
// Al volver a una lista o a la batalla se queda donde estaba. espera: el sitio al que ir cuando lleguen los datos que faltan
const sitio = {}, VUELVE = /^(inicio|ajustes|tropas|miniaturas|batalla|combate|fichas|codex|ejercito|reglas|misiones)/; let ult = null, espera = null;
try { history.scrollRestoration = 'manual'; } catch {}
const huella = el => !el || !main.contains(el) ? '' : el.id ? '#' + CSS.escape(el.id) : el.tagName.toLowerCase() + [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
function ir(mant) {
  if (IAA) return;
  luego = false; const dentro = quienSoy(); document.body.classList.toggle('enmesa', dentro && aqui() === 'batalla' && !!S.bat?.me && !S.bat.fin); $('#nav').hidden = !dentro; if (!dentro) { ult = null; const puesto = ['nu-nom', 'g-cod'].map(i => [i, $('#' + i)?.value]); entraU(); for (const [i, v] of puesto) if (v && $('#' + i)) $('#' + i).value = v; pintaMenu('inicio'); return pintaCab(); }
  const h = aqui(), r = RES.find(([p]) => h.startsWith(p)), tab = r ? r[2] : h === 'oficiales' ? 'codex' : h === 'nueva-ficha' ? 'fichas' : h === 'misiones' ? 'reglas' : VIS[h] ? h : 'inicio', igual = mant === true && ult === h, y = igual ? espera ?? scrollY : ult !== h && VUELVE.test(h) && sitio[h] || 0, foco = igual ? huella(document.activeElement) : '';
  if (ult && ult !== h) { sitio[ult] = scrollY; renE = ''; } abriendo = false;
  // Desde la lista se entra siempre por arriba
  if (h === 'codex' || h === 'ejercitos') for (const k in sitio) if (k.startsWith(h === 'codex' ? 'codex-' : 'ejercito-')) delete sitio[k];
  pintaMenu(tab);
  r ? r[1](h.slice(r[0].length)) : (VIS[h] || inicio)(); espera = abriendo ? y : null; scrollTo(0, y); if (foco) $(foco, main)?.focus({ preventScroll: true }); ult = h; persistir(); pintaCab();
}
const red = () => ir(true), tabAct = aqui;
addEventListener('hashchange', ir); addEventListener('fm-instalar', () => { if (['inicio', 'ajustes'].includes(aqui()) && !escribe()) red(); });
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset, v = t.type === 'checkbox' ? t.checked : t.value, num = x => x === '' || isNaN(+x) ? x : +x;
  if (eligeF(t, d, v)) return;
  if (d.cs) { S.cs = arr(S.cs).filter(x => x !== d.cs); if (v) S.cs.push(d.cs); red(); } else if (d.mn) ponCol({ [d.mn]: Math.max(0, ent(v)) }); else if (t.id === 'mf') { S.mf = v; persistir(); listaM(); } else if (t.id === 'cf' || t.id === 'pf') { S.cf = v; red(); } else if (t.id === 'ct') { S.ct = +v; red(); } else if (t.id === 'cc') { S.cc = v; red(); }
  else if (d.x) { S.ctx[d.x] = v; if (enBat() && ['llego', 'desemb'].includes(d.x)) { for (const k of escuadra(S.bat.u, S.atU)) S.bat.u[k][d.x === 'llego' ? 'lleg' : 'des'] = v ? turnoDe() : ''; subirBat(); } suelta(); red(); } else if (d.nu) { (S.nu ||= {})[d.nu] = Math.max(0, ent(v)); suelta(); red(); } else if (d.man) { S.man[d.man] = num(v); suelta(); red(); } else if (d.on) { S.on[d.on] = v; if (v && d.g) for (const y of document.querySelectorAll('[data-on]')) if (y !== t && y.dataset.g === d.g) S.on[y.dataset.on] = false; suelta(); red(); }
  else if (t.id === 'mi-ej') oficial(v).then(red); else if (t.id === 'mi-tt') { S.tt = +v; red(); }
  else if (t.id === 'ap-n') ponAp({ n: v }); else if (d.apc) ponAp({ p: ESTILOS[0][1], a: ESTILOS[0][2], f: ESTILOS[0][3], ...(apDe(S.yo)?.p ? apDe(S.yo) : {}), [d.apc]: v }); else if (t.id === 'fu-foto') { if (t.files[0]) ponFoto(d.f, t.files[0]); } else if (t.id === 'ap-foto') { if (t.files[0]) fotoAp(t.files[0]); }
  else if (t.id === 'mi-nom') { const u = yo(), n = v.trim(); if (u && n) guardar('usuarios', { ...nube.usuarios[u.id], id: u.id, nombre: n.slice(0, 24) }).then(red); }
  else if (t.id === 'atU' || t.id === 'deU') { ponU(t.id === 'deU' ? 1 : 0, +v); red(); }
  else if (d.le) { S.libE[d.le] = v; const ids = v[0] === '@' ? deFac(v.slice(1)).map(f => f.id) : v ? E.get(v).unidades.map(u => u.f).filter(i => lista(F.get(i))) : null, a = S.lib[d.le].f; if (!ids || ids.length) elegirL(+d.le, !ids || ids.includes(a) ? a : ids[0]); else { S.libE[d.le] = ''; aviso('Ese ejército no tiene unidades con la ficha completa'); } red(); }
  else if (d.lf) { elegirL(+d.lf, v); red(); } else if (d.ll) { const l = +d.ll; S.lib = S.lib.filter((u, i) => i < 2 || u.con !== l); if (v) S.lib.push(nueva(l, v, minis(F.get(v)), { con: l })); limpia(); red(); }
  else if (t.id === 'ptam') { S.pre.tam = +v; red(); } else if (t.id === 'pemp') { S.pre.emp = v; persistir(); } else if (/^p[je]\d$/.test(t.id)) { const j = +t.id[2]; S.pre[t.id[1]][j] = v; if (t.id[1] === 'j') S.pre.e[j] = ''; S.pre.sin[j] = []; S.pre.cmd[j] = null; red(); }
  else if (d.pon) { const i = d.pon.indexOf('.'), l = S.pre.sin[d.pon.slice(0, i)], k = d.pon.slice(i + 1); v ? l.splice(l.indexOf(k), 1) : l.push(k); red(); } else if (d.cmd) { S.pre.cmd[d.cmd] = v; persistir(); }
  else if (d.uo) cambiaE(x => { const u = x.unidades.find(q => q.k === d.k); if (!u) return false; u.ops = { ...(u.ops || {}), [d.uo]: v ? 1 : 0 }; }); else if (d.ue) cambiaE(x => cambiaU(x, d.k, d.ue, v)); else if (d.ee) cambiaE(x => { if (d.ee === 'uid') { x.uid = U.has(v) ? v : ''; x.jugador = nomJ(v); } else if (d.ee === 'faccion') cambiaFac(x, v); else x[d.ee] = d.ee === 'tam' ? +v : v; }); else if (d.de) cambiaE(x => { x.dest = (x.dest || []).filter(n => n !== d.de); if (v) x.dest.push(d.de); });
  else if (d.aco != null) { if (v === '') return; for (const k of escuadra(S.bat.u, +v)) S.bat.u[k].acob = true; subirBat(); red(); }
  else if (t.id === 'cq') S.cq = +v; else if (t.id === 'fav') { S.fav = v; red(); } else if (t.id === 'fac') { S.fac = v; lis(); persistir(); } else if (t.id === 'est') { S.est = v; red(); } else if (t.id === 'u-f') tam(); else if (t.id === 'pgs') location.replace('#pagina-' + v);
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'fil') { S.fil = t.value; lis(); persistir(); } else if (t.id === 'mq') { S.mq = t.value; listaM(); persistir(); } else if (t.id === 'cxq') { S.cxq = t.value; listaCx(); persistir(); } else if (t.id === 'cxf') { S.cxf = t.value; listaLibro(); persistir(); } else if (t.id === 'rgq') { S.rgq = t.value; S.rgm = false; listaR(); persistir(); } else if (t.dataset.e && S.borr) { campo(t.dataset.e, t.value); persistir(); } else if (t.id === 'u-n') tam(1); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (/^d-/.test(e.target.id)) anota(); else if (e.target.id === 'mm') $('#mmok').click(); else if (e.target.id === 'nu-nom') $('#nuevoU').click(); else if (e.target.id === 'g-cod') $('#entraG').click(); });
document.addEventListener('toggle', e => { const t = e.target, o = t.open, k = { mas: 'abM', masarmas: 'abA', mort: 'abH', fuera: 'abF', ajus: 'abJ', fijas: 'abJF', rfase: 'abR' }[t.id]; if (k) { S[k] = o; if (k === 'abR') abreR(t); } else if (t.dataset?.cu) abreCx(t); else if (/^pd\d$/.test(t.id)) (S.abP ||= [])[t.id[2]] = o; else if (/^es\d$/.test(t.id)) (S.abS ||= [])[t.id[2]] = o; else if (t.classList?.contains('uni')) { const u = t.id.slice(4); if (o) S.abU = u; else if (S.abU === u) S.abU = ''; } }, true);
const resumen = (f, n) => ({ unidad: f.nombre, ...n, perfiles: f.modelos.map(m => Object.fromEntries(perfil(m))), armas: f.ataques.map(a => `${a.n}: ${linea(a)}${a.kw?.length ? ' [' + a.kw.map(kwES).join(', ') + ']' : ''}`), habilidades: f.hab.map(h => `${h.n}: ${h.t}`), basicas: f.basicas });
async function pide(t, texto) {
  const p = $('#ia'); t.disabled = true; p.innerHTML = '<p class="tir" style="white-space:pre-wrap">Pensando…</p>'; const q = p.firstChild;
  try { const r = await sample(texto, { modelTier: 'default', onText: x => q.textContent = x.text }); q.textContent = r.text; } catch (x) { q.textContent = errIA(x); } t.disabled = false;
}
function cambiaLado(j) { const a = S.atU, d = S.deU, us = S.bat.u; if (j === S.atJ) return; S.atJ = j; limpia(); S.sb = null; if (us[a] && us[d] && cabeza(us, a) && cabeza(us, d)) { S.deU = a; ponU(0, d); } }
const seguro = (t, txt) => { if (t.dataset.ok) return true; t.dataset.ok = 1; t.textContent = txt; t.classList.add('pri'); return false; };
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, h = location.hash.slice(1), b = S.bat, dd = +d.d; if (pulsaF(t, d)) return;
  if (d.mia) ponFac(d.mia); else if (d.mi) mando(d.mi, dd); else if (d.ct) { S.ct = +d.ct; red(); scrollTo(0, 0); } else if (d.mt) { S.mt = d.mt; red(); if (t.closest('#mt')) scrollTo(0, 0); } else if (d.mfa != null) { S.mf = d.mfa; red(); } else if (d.todo) todoDe(d.todo); else if (d.comp) { await ponCol({ [d.comp]: (colDe(S.yo)[d.comp] || 0) + +d.n }); aviso('Apuntada en tus miniaturas'); }
  else if (d.ofi) ponOfi(E.get(d.ofi));
  else if (d.cb) pulsaCb(d);
  else if (d.g) pulsaG(d);
  else if (d.modo) { S.modo = d.modo; S.nAt = {}; suelta(); red(); }
  else if (d.mo) { const n0 = { ...S.nAt }; S.nAt[d.a] = +t.closest('.arma').querySelector('output').textContent; S.nAt[d.mo] = 0; if (enBat() && S.bat.me && S.ctx.tir) { const i = +d.a.split('.')[0], c = F.get(S.bat.u[i].f).ataques.map((_, w) => filas(escena()).find(x => x.id === i + '.' + w)?.n || 0); if (!cabeT(i, c)) { S.nAt = n0; return aviso('Con ese modo no llegan tantas'); } } suelta(); red(); }
  else if (d.fa) { S.fac = d.fa; red(); scrollTo(0, 0); }
  else if (d.pg) location.replace('#pagina-' + d.pg); else if (d.rgc) { S.rgb = +d.n; location.hash = 'regla-' + d.rgc; } else if (d.est) { S.est = d.est; location.hash = 'estrategia'; }
  else if (d.w) { ponN(d.w, dd); suelta(); red(); }
  else if (d.bt) { S.apunto = ''; (S.dichas ||= []).push(d.bt); entraBat(d.bt); llamada(); } else if (d.nobt) { (S.dichas ||= []).push(d.nobt); persistir(); llamada(); }
  else if (d.soy) soy(d.soy); else if (d.apt) { const e = ESTILOS[+d.apt]; ponAp({ p: e[1], a: e[2], f: e[3] }); } else if (d.tema != null) ponTema(d.tema); else if (d.ape) ponAp({ e: d.ape, img: '' }); else if (d.col) { const u = yo(); if (u) { await guardar('usuarios', { ...nube.usuarios[u.id], id: u.id, c: +d.col }); red(); const x = $('#ajG'); if (x) x.open = true; } }
  else if (d.u) { const bt = enBat(), us = bt ? b.u : S.lib, u = us[d.u]; suma(u, dd, !bt); suelta(); S.ant = null; if (bt) subirBat(); red(); }
  else if (d.pac != null) { S.pac = d.pac; suelta(); red(); }
  else if (d.m) { const [i, k] = d.m.split('.'), j = b.j[i]; if (enLin() && (!puedoM(+i) || petA(b))) return; if (phPon(k + '.' + i, dd)) return; j[k] = Math.max(0, j[k] + dd); subirBat(); red(); }
  else if (d.aj) { cambiaLado(+d.aj); red(); baja('.duelo'); }
  else if (d.es) { const J = b.j[d.es]; J.pm = Math.max(0, J.pm - d.c); J.est.push(d.n); if (d.n === 'Valor insensato') J.vu.push(d.n); anotaLog(`${J.nom} usa ${d.n}`); subirBat(); red(); }
  else if (d.ch) { if (d.r === 't' ? !valeD(0) : soloA() && !valeD(1)) return; const i = +d.ch, l = [D6(), D6()], s = l[0] + l[1], L = ldDe(b.u, i), ok = d.r === 't' ? s >= L : d.r === 's', n = nomEsc(b.u, i); for (const k of escuadra(b.u, i)) Object.assign(b.u[k], { acob: !ok, chq: marca() }); const x = `${n}${d.r === 't' ? ` saca ${s} y necesitaba ${L}` : ''}: ${ok ? 'aguanta' : 'acobardada'}.`; S.dfase = { m: marca(), l: d.r === 't' ? l.map(v => ({ v, ok: true })) : [], t: x }; if (!ok) anotaLog(x); subirBat(); red(); }
  else if (d.ob) { if (enLin() && (!puedoM(b.turno) || petA(b))) return; const J = b.j[b.turno], p = Math.min(15, 5 * d.ob), n = b.me ? Math.min(3, ctrlM().filter(x => x === b.turno).length) : +d.ob; J.pv += p; b.obj = marca(); anotaLog(`${J.nom} gana ${p} puntos por objetivos${n !== +d.ob ? `. Lo ha cambiado a mano: la app contaba ${5 * n}` : ''}`); subirBat(); red(); }
  else if (d.ac) { for (const k of escuadra(b.u, +d.ac)) b.u[k].acob = false; subirBat(); red(); }
  else if (d.esp) mortal(+d.esp);
  else if (d.pos) { S.pos = d.pos; red(); }
  else if (d.usa) { asegurar(); const l = +d.usa, x = [...E.values()], q = x.find(y => y.id === S.libE[l] && deEj(y.id, d.id)) || (l ? null : x.find(y => deEj(y.id, d.id))); S.libE[l] = q?.id || ''; elegirL(l, d.id); S.cbp = l ? 0 : 1; delete sitio.combate; location.hash = 'combate'; }
  else if (d.qa) { S.borr.ataques.splice(+d.qa, 1); red(); } else if (d.qm) { S.borr.modelos.splice(+d.qm, 1); red(); }
  else if (d.ex) cambiaE(x => cambiaX(x, d.ex, d.z, dd)); else if (d.ar) cambiaE(x => cambiaA(x, d.ar, d.z, dd)); else if (d.arb) cambiaE(x => { delete x.unidades.find(u => u.k === d.arb).arm; });
  else if (d.unk != null || d.una != null || d.unn) pulsaU(d);
  else if (d.sg) cambiaE(x => { x.sg = d.sg; });
  else if (d.du) cambiaE(x => { const i = x.unidades.findIndex(u => u.k === d.du), u = structuredClone(x.unidades[i]); u.k = libreK(x, u.f); u.con = ''; u.mejora = null; x.unidades.splice(i + 1, 0, u); S.abU = u.k; });
  else if (d.qu) cambiaE(x => { x.unidades = x.unidades.filter(u => u.k !== d.qu); x.unidades.forEach(u => { if (u.con === d.qu) u.con = ''; }); if (x.sg === d.qu) x.sg = ''; });
  else switch (t.id) {
    case 'recx': ir(); break;
    case 'rgmas': S.rgm = true; listaR(); break;
    case 'duda': pide(t, dudaIA()); break;
    case 'zoom': S.zoom = !S.zoom; red(); break;
    case 'tirar': empezar(true); break;
    case 'guiado': empezar(false); break;
    case 'anotar': if (S.tir?.bat && !valeD(1)) break; if (alDia()) anota(); break;
    case 'tirapaso': if (S.tir?.bat && !valeD(0)) break; if (alDia()) { tiraPaso(); pon(); } break;
    case 'tiraresto': if (S.tir?.bat && !valeD(0)) break; if (alDia()) { while (!S.tir.fin) tiraPaso(); pon(); } break;
    case 'cancelaT': if (!seguro(t, 'Pulsa otra vez para cancelarlo')) break; S.bat.tir = S.tir = null; subirBat(); red(); break;
    case 'vistoT': suelta(); red(); break;
    case 'aplicar': S.ant = { lib: S.lib }; S.lib = S.tir.us; S.tir.aplicado = true; red(); break;
    case 'repetir': suelta(); red(); baja('.duelo'); break;
    case 'deshacer': if (enLin() && enBat() || soloA()) return; if (S.tir?.bat && S.tir.antes) { vuelve(S.tir.antes); if (S.tir.nA0) S.nAt = S.tir.nA0; S.bat.tir = null; anotaLog('Se deshace el último ataque'); subirBat(); } else if (S.ant?.foto) { vuelve(S.ant.foto); subirBat(); } else if (S.ant?.lib) S.lib = S.ant.lib; S.ant = S.tir = S.mres = null; red(); break;
    case 'otro': S.sb = [-1, S.deU]; limpia(); red(); baja('.duelo'); break;
    case 'mmok': { const n = ent($('#mm').value); if (n < 1) return aviso('Escribe cuántas heridas mortales recibe'); if (enBat() && enLin() && dadosB() === 1) { const sc = escena(); pideP({ t: 'mm', i: sc.at, k: sc.de, n: Math.min(99, n), tx: `${uno(Math.min(99, n), 'herida mortal', 'heridas mortales')} a ${nomEsc(sc.us, sc.de)}, de ${nomEsc(sc.us, sc.at)}` }); break; } mortal(null, n); break; }
    case 'dsueltos': { const n = Math.min(150, Math.max(1, ent($('#ds-n').value))), x = +$('#ds-x').value, l = Array.from({ length: n }, () => { const v = D6(); return { v, ok: v >= x }; }); S.ds = { n, x }; $('#dsres').innerHTML = `${caras(l)}<p><b>${uno(l.filter(y => y.ok).length, 'éxito', 'éxitos')}</b> de ${n}. Suman ${l.reduce((s, y) => s + y.v, 0)}.</p>`; persistir(); break; }
    case 'empieza': empieza(); break;
    case 'dadof': { const x = FASES[b.fase].d, l = Array.from({ length: x[1] }, D6), n = l.reduce((a, y) => a + y, 0); S.dfase = { m: marca(), l: l.map(v => ({ v, ok: true })), t: x[2](n) }; red(); break; }
    case 'ctira': { const i = +$('#cq').value, l = [D6(), D6()], n = l[0] + l[1]; S.cq = i; S.dfase = { m: marca(), l: l.map(v => ({ v, ok: true })), t: `${nomEsc(b.u, i)} puede cargar contra enemigos a ${n}" o menos.${n === 2 ? ' Con un doble 1 no llega.' : ''}` }; red(); break; }
    case 'cllega': { const i = +$('#cq').value; for (const k of escuadra(b.u, i)) b.u[k].carg = turnoDe(); anotaLog(`${nomEsc(b.u, i)} carga`); S.cq = null; subirBat(); red(); break; }
    case 'sigfase': sigFase(); break;
    case 'finbat': if (!seguro(t, 'Pulsa otra vez para terminar')) break; limpia(); b.fin = true; subirBat(); ir(); break;
    case 'seguir': b.fin = false; if (b.ani) { b.ani = 0; b.sigue = 1; } subirBat(); ir(); break;
    case 'nuevabat': case 'salirB': enviar(); limpia(); S.bat = null; S.bid = ''; S.sb = null; persistir(); dondeYo(); location.hash === '#batalla' ? ir() : location.hash = 'batalla'; scrollTo(0, 0); break;
    case 'borraB': if (!seguro(t, 'Pulsa otra vez para borrarla')) break; { const id = S.bid; S.pend = false; limpia(); const ia = S.bat?.ia; S.bat = null; S.bid = ''; if (ia) guardaIA({}, id); else await guardar('batallas', { id, borrado: true }); dondeYo(); ir(); } break;
    case 'apunto': S.apunto = b.id; red(); break;
    case 'haz': { const f = facC(), m = S.ct || 1000, { h: q } = aconseja(f, m, !!S.cc && CAOS.includes(f)); if (q.l.length) await guardaL(q.e, `${f} ${mil(m)}`, 'Hecho por la app con tus miniaturas. Es un consejo: cámbialo a tu gusto.'); break; }
    case 'ap-no': ponAp(null); break;
    case 'traeE': { const e = E.get($('#tr-e').value), c = colDe(S.yo), m = {}; for (const u of e.unidades) if (F.has(u.f)) m[u.f] = (m[u.f] || 0) + u.n; for (const k in m) m[k] = Math.max(m[k], c[k] || 0); await ponCol(m); aviso('Apuntadas en tus miniaturas'); break; }
    case 'nuevoU': nuevoUsuario(); break;
    case 'otroU': S.yo = ''; S.pre.j = ['', '']; persistir(); dondeYo(); ir(); break;
    case 'quitaU': if (!seguro(t, 'Pulsa otra vez para quitarlo')) break; if (await guardar('usuarios', { id: h.slice(8), borrado: true })) location.hash = 'inicio'; break;
    case 'entraG': { const v = $('#g-cod').value, c = codDe(v), mio = v.match(/[?&]mio=([a-z0-9]{12,40})/); if (mio) { try { localStorage.setItem('fm-mio', mio[1]); } catch {} } if (!c) aviso('Ese enlace no trae ningún grupo'); else aGrupo(c); break; }
    case 'creaG': aGrupo(Red.codigo()); break;
    case 'sinG': S.sinG = true; persistir(); ir(); break;
    case 'invita': invitar(); break;
    case 'instala': if (await web.instala()) t.hidden = true; break;
    case 'bajacx': t.disabled = true; web.codex(x => { const q = $('#cxprog'); if (q) q.textContent = x.h < x.de ? `Guardando páginas: ${x.h} de ${x.de}` : x.mal ? `Han fallado ${x.mal}. Prueba otra vez con mejor conexión.` : 'Códex guardado: ya se puede abrir sin conexión.'; if (x.h === x.de) t.disabled = false; }); break;
    case 'ayuda': { const res = i => b.u.filter(u => u.j === i && vivas(u) && lista(F.get(u.f))).map(u => resumen(F.get(u.f), { quedan: queda(u), de: u.n === 1 ? Hde(u) : u.n })); pide(t, `Eres un jugador experto de Warhammer 40,000 (11ª edición). Aconseja a ${b.j[b.turno].nom} para esta fase en español sencillo y menos de 180 palabras, sin markdown: qué unidad usar contra cuál y por qué. Usa SOLO estos datos, no inventes reglas, y no sabes la posición en la mesa: dilo si importa.\nRonda ${b.ronda}, fase de ${FASES[b.fase].n}. Tiene ${b.j[b.turno].pm} puntos de mando y puede usar: ${estrs(b.turno).map(x => `${x.n} (${x.t})`).join('; ')}\nSUS UNIDADES: ${JSON.stringify(res(b.turno))}\nENEMIGO: ${JSON.stringify(rivales(b.turno).flatMap(res))}`); break; }
    case 'consejo': { const f = F.get(h.slice(6)), ej = [...E.values()].find(x => cabe(f, x.faccion)); pide(t, `Eres un jugador experto de Warhammer 40,000 (11ª edición). Usando SOLO estos datos, explica en español sencillo y en menos de 200 palabras: para qué sirve esta unidad, contra qué usarla, qué evitar y con quién combinarla de la lista. Sin markdown. No cites reglas que no estén en los datos.\nUNIDAD: ${JSON.stringify(resumen(f, { puntos: f.pts }))}\nLISTA (${f.faccion}): ${(ej?.unidades || []).map(u => nomF(u.f)).join(', ') || 'ninguna todavía'}`); break; }
    case 'masarma': S.borr.ataques.push({ n: '', tipo: 'd', alc: '24', A: '1', HP: '3+', F: 4, FP: 0, D: '1', kw: [], x: 'n' }); red(); break;
    case 'masperfil': S.borr.modelos.push(mod0()); red(); break;
    case 'leer': leer(); break;
    case 'gficha': {
      const { _de, ...x } = structuredClone(S.borr); if (!x.nombre && x.en) x.nombre = x.en;
      if (!x.nombre || !x.faccion) return aviso('Faltan el nombre o la facción'); if (x.modelos.some(m => !+m.R || !+m.SV || !+m.H)) return aviso('Faltan R, S o H del perfil'); if (!x.modelos.every(m => /\d/.test(m.LD))) return aviso('Falta la L del perfil');
      for (const k of ['prov', 'propio', 'eqp', 'lidp', 'sinhab']) delete x[k]; if (!_de) for (const k of ['cod', 'de', 'demL']) delete x[k]; x.id = _de || slug(x.nombre); if (!_de && F.has(x.id)) x.id = slug(x.nombre + ' ' + x.faccion); if (!_de && (F.has(x.id) || ordenF().some(f => f.faccion === x.faccion && [f.nombre, f.en].some(n => n && norm(n) === norm(x.nombre))))) return aviso('Esa unidad ya tiene ficha en esa facción: búscala en Fichas y pulsa Editar');
      t.disabled = true; if (await guardar('fichas', x)) { S.borr = null; aviso('Ficha guardada'); location.hash = 'ficha-' + x.id; } t.disabled = false; break; }
    case 'aj-no': S.aj = {}; persistir(); red(); aviso('Ajustes de este móvil como al principio'); break;
    case 'ren-si': renE = h.slice(9); red(); $('#e-nom')?.select(); break;
    case 'ren-no': renE = ''; red(); break;
    case 'oficialE': ponOfi(ejAct()); break;
    case 'esmia': { const x = ejAct(); if (x && !dueno(x) && !ejemploE(x) && await guardar('ejercitos', { ...structuredClone(x), uid: S.yo, jugador: soyYo().nombre })) { red(); aviso('Ya es tuya'); } break; }
    case 'fu-no': { if (suyaF(d.f)?.uid === S.yo && await borrar('fotos', d.f)) red(); break; }
    case 'bficha': case 'bejer': { const c = t.id === 'bficha' ? 'fichas' : 'ejercitos', id = h.slice(c === 'fichas' ? 7 : 9), o = esBase(c, id); if (c === 'ejercitos' && !(E.has(id) && esMia(E.get(id)))) break; if (!seguro(t, o ? 'Pulsa otra vez para confirmar' : 'Pulsa otra vez para borrar')) break; if (await borrar(c, id)) { S.borr = null; if (o && c === 'ejercitos') red(); else location.hash = c; } break; }
    case 'nuevoE': { const nombre = $('#n-nom').value.trim(); if (!nombre) return aviso('Ponle un nombre'); const id = idE(nombre); if (await guardar('ejercitos', { id, nombre, uid: S.yo, jugador: soyYo().nombre, faccion: $('#n-fac').value, tam: aj().tam || 2000, dest: [], notas: [], sg: '', unidades: [] })) location.hash = 'ejercito-' + id; break; }
    case 'copiaE': { const x = structuredClone(E.get(t.dataset.id) || ejAct()), id = idE(x.nombre); if (await guardar('ejercitos', { ...x, id, uid: S.yo, jugador: soyYo().nombre, nombre: dueno(x)?.id === S.yo ? `${x.nombre} (copia)` : x.nombre, notas: [] })) { location.hash = 'ejercito-' + id; aviso('Copia hecha: ya es tuya'); } break; }
  }
});

// ---- Arranque
const cargar = async n => { const r = await fetch('data/' + n + '.json'); if (!r.ok) throw Error(n); return r.json(); };
async function arrancar(d) {
  if (d?.S?.v === S.v) Object.assign(S, d.S);
  try { const [f, m, i, z, e, x, r] = await Promise.all(['fichas', 'marines', 'imperio', 'xenos', 'ejercitos', 'facciones', 'reglas'].map(cargar)); Object.assign(base, { fichas: [...f, ...m, ...i, ...z], ejercitos: e, facciones: x, reglas: r }); for (const y of base.fichas) y.esp = enLista(y.esp); }
  catch { main.innerHTML = '<p>No se han podido cargar las fichas. Vuelve a abrir la página.</p>'; return; }
  await Promise.all([cargar('topes').then(x => { TOP = x; }).catch(() => {}), cargar('mapas').then(x => { MAPS = x; }).catch(() => {}), cargar('misiones').then(x => { MIS = x; }).catch(() => {})]); cargar('listas').then(x => { LIS = x; if ($('#montado')) red(); }).catch(() => {}); mezclar(); const c = window.claude;
  if (!S.yo && web) { const q = new URLSearchParams(location.search).get('yo'); if (web.puesta && /^[a-z0-9-]{1,40}$/.test(q || '')) S.yo = q; }
  if (!location.hash && S.yo && !(S.bat && !S.bat.fin) && MENU.some(m => m[0] === aj().ini)) history.replaceState(null, '', location.pathname + location.search + '#' + aj().ini);
  if (c?.use) {
    ir(); c.use('sample').then(async s => { sample = s; fotosOK = s && (await s.limits().catch(() => null))?.images || null; if (s && /^(editar|nueva)/.test(aqui()) && !$('#txt')?.value) red(); if (s) for (const q of ['#consejo', '#imp', '#ayuda', ...(S.rgq ? ['#duda'] : [])]) if ($(q)) $(q).hidden = false; }).catch(() => {});
    const db = await c.use('db').catch(() => null); if (db) alm = deClaude(db);
  }
  if (!alm) { let g = ''; try { g = web && localStorage.getItem('fm-grupo') || ''; } catch {} let pT = 0; alm = await Red.abre(g, { alCambiar: () => { clearTimeout(pT); pT = setTimeout(() => { pintaCab(); if (!$('#nav').hidden === !quienSoy() || $('#busca')) repinta(); }, 60); } }); }
  const tarda = setTimeout(() => aviso('No llego a los datos guardados; lo que ves puede no estar al día'), 10000), cols = Object.keys(nube), T = x => JSON.stringify(x);
  for (const col of cols) alm.oye(col, (l, cache) => {
    if (!cache) { listo[col] = true; if (cols.every(k => listo[k])) clearTimeout(tarda); } const a = nube[col], igual = Object.keys(l).length === Object.keys(a).length && Object.keys(l).every(k => T(l[k]) === T(a[k])); if (igual && col !== 'batallas') return; nube[col] = l;
    if (col !== 'batallas') { mezclar(); return repinta(); }
    const t = S.bat?.t, id = S.bat?.id, an = antB(); llegaBat(); llamada(); miraAv(); miraTu(an); if (S.bat?.t !== t || S.bat?.id !== id || !igual && (aqui() === 'inicio' || aqui() === 'batalla' && !S.bat)) repinta();
  }, () => { clearTimeout(tarda); aviso('No se han podido leer los datos guardados'); });
  if (alm.red) alm.oye('avisos', l => { avD = l; miraAv(); });
  deAntes(); dondeYo(); traeMio(); if (!c?.use) ir();
}
// La base de datos de la página en claude.ai, con las mismas órdenes que la red del grupo
const deClaude = db => { let ult = 0; return { guarda: (p, v) => db.doc(p).set(v), fija: (p, v) => { const t = ult = Math.max(Date.now(), ult + 1, (v.t || 0) + 1), { id, ...r } = v; return { t, p: Promise.resolve(db.doc(p).set(JSON.parse(JSON.stringify({ ...r, t })))) }; }, oye: (c, f, mal) => db.collection(c).onSnapshot(s => f(Object.fromEntries(s.docs.map(x => [x.id, x.data()])), s.metadata.fromCache), mal) }; };
// Lo guardado con versiones anteriores de la app en este mismo móvil
function deAntes() {
  try { const g = JSON.parse(localStorage.getItem('fm-nube') || 'null'); if (g) { for (const c of ['fichas', 'ejercitos']) for (const [id, x] of Object.entries(g[c] || {})) if (!nube[c][id]) alm.guarda(c + '/' + id, x); localStorage.removeItem('fm-nube'); } } catch {}
  if (S.bat && !S.bat.id) { S.bid = S.bat.id = Date.now().toString(36) + 'a'; S.bat = limpiaB(S.bat); S.bat.t = 0; if (S.tir?.bat) S.tir = null; subirBat(); }
}
addEventListener('pagehide', () => enviar()); document.addEventListener('visibilitychange', () => { if (document.hidden) enviar(); });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S }));
hot?.ready ? hot.ready(arrancar) : arrancar(hot?.data);
