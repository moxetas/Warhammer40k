// ---- «¡Es tu turno!»: quien espera toca «Avisar» y al otro le sale un cartel con sonido. Cuando te pasan el turno sale solo.
// El aviso viaja por la red del grupo (avisos/<a quién>) y no toca la partida. Con la app cerrada no puede sonar: el cartel espera a que la abra
let sonC = null, sonFin = 0, avCie = 0, avE = null, avD = {};
const claveV = b => `${b.ronda}:${b.turno}`, CADUCA = 6 * 3600e3;
// Los móviles solo dejan sonar después de haber tocado la pantalla una vez
function despS() { try { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return; sonC ||= new C(); if (sonC.state !== 'running') sonC.resume().catch(() => {}); } catch {} }
for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, despS, { capture: true, passive: true });
function suena() {
  if (aj().mudo) return false; try { navigator.vibrate?.([220, 90, 220, 90, 420]); } catch {} if (sonC?.state !== 'running') return false;
  const t0 = Math.max(sonC.currentTime + .03, Math.min(sonFin, sonC.currentTime + 3.5)); sonFin = t0 + 1.2; for (const [f, a, d] of [[392, 0, .16], [523, .18, .16], [659, .36, .16], [784, .54, .6]]) for (const [m, v] of [[1, .32], [2, .1]]) { const o = sonC.createOscillator(), g = sonC.createGain(); o.type = 'triangle'; o.frequency.value = f * m; g.gain.setValueAtTime(.0001, t0 + a); g.gain.exponentialRampToValueAtTime(v, t0 + a + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + d); o.connect(g).connect(sonC.destination); o.start(t0 + a); o.stop(t0 + a + d + .05); }
  return true;
}
function cartel(b, de, veces = 1) {
  const q = $('#cartel'), dentro = b.id === S.bid && aqui() === 'batalla', otros = b.j.filter((_, i) => i !== soyJ(b)).map(j => j.nom).join(' y ');
  q.innerHTML = `<b>${b.turno === soyJ(b) ? '¡Es tu turno!' : '¡Te toca!'}</b><span>${de ? `${esc(de)} te avisa` : `Contra ${esc(otros)}`}</span>${dentro ? '<button class="pri" data-cie="1">Vale</button>' : `<div class="fila"><button class="pri" data-bt="${esc(b.id)}" data-cie="1">Entrar</button><button data-cie="1">Ahora no</button></div>`}`;
  q.hidden = false; for (let i = 0; i < veces; i++) suena(); clearTimeout(avCie); if (!de) avCie = setTimeout(() => q.hidden = true, 7000);
}
// Un aviso solo sale si de verdad te toca. Si llega antes que la jugada del otro, espera a que llegue
function miraAv() {
  const a = avD[S.yo]; if (!a || !quienSoy() || S.avV === a.t || Date.now() - a.t > CADUCA || !nube.batallas[a.b]?.u) return; const b = limpiaB({ ...nube.batallas[a.b], id: a.b });
  if (b.fin || claveV(b) !== a.k || !meToca(b)) return; const van = S.avR?.r === a.r ? S.avR.n : 0, n = Math.min(3, Math.max(1, ent(a.n) - van)); S.avV = a.t; S.avR = { r: a.r, n: ent(a.n) }; S.turV = { ...S.turV, [b.id]: claveV(b) }; persistir(); cartel(b, txt(a.de).slice(0, 24), n); // si dos avisos llegan juntos, suena dos veces
}
// Te acaban de pasar el turno. ant: por dónde iba esta partida en este móvil, para no avisarte de lo que haces tú
function miraTu(ant) {
  if (!quienSoy()) return; const v = {}, L = batsDe(false).filter(b => !b.ia && soyJ(b) >= 0 && enLin(b)); let sale = null;
  for (const b of L) { const k = claveV(b), y = S.turV?.[b.id]; v[b.id] = k; if (y && y !== k && ant !== b.id + ':' + k && b.turno === soyJ(b)) { if (meToca(b)) sale ||= b; else v[b.id] = y; } }
  if (JSON.stringify(v) !== JSON.stringify(S.turV || {})) { S.turV = v; persistir(); } if (sale) cartel(sale);
}
const antB = () => S.bat ? S.bat.id + ':' + claveV(S.bat) : '';
const aQuien = b => { const y = soyJ(b); return y < 0 ? [] : esperaA(b).filter(i => i !== y && b.j[i].uid); };
// Tres avisos seguidos, sin esperar entre uno y otro; a los diez segundos, otros tres, y así todas las veces que haga falta
const AVS = 3, PAUSA = 10000, tanda = b => avE && avE.b === b.id && Date.now() - avE.h < PAUSA ? avE : null;
function avisaB() {
  const b = S.bat, l = alm?.red && alm.cod && b ? aQuien(b) : []; if (!l.length) return ''; const n = tanda(b)?.n || 0;
  return `<button class="pri" data-avisa="1" ${n >= AVS ? 'disabled' : ''}>${n >= AVS ? `Avisado ${AVS} veces` : n ? 'Avisar otra vez' : `Avisar: ${l.some(i => i === b.turno) ? '¡es tu turno!' : '¡te toca!'}`}</button>`;
}
const avisoT = () => S.bat && tanda(S.bat) ? esc(avE.x) : '', ponAv = () => { const q = $('[data-avisa]'), n = $('#avx'); if (q) q.outerHTML = avisaB(); if (n) n.innerHTML = avisoT(); };
let avTm = 0;
async function avisale() {
  const b = S.bat, l = b ? aQuien(b) : [], y = b && tanda(b); if (!l.length || y?.n >= AVS) return; const h = Date.now(), k = claveV(b), n = (y?.n || 0) + 1, r = y?.r || h, fuera = l.filter(i => !enLinea(b.j[i].uid));
  avE = { b: b.id, h, n, r, x: `${n > 1 ? `Avisado ${n} veces. ` : 'Avisado. '}${!alm.estado().n ? 'Ahora no tienes conexión: le llegará cuando vuelva.' : fuera.length ? `${nomsJ(b, fuera)} no tiene la app abierta: le saldrá al entrar. Para que se entere ya, avisa por WhatsApp.` : 'Le sale el cartel en su móvil.'}` };
  ponAv(); clearTimeout(avTm); avTm = setTimeout(ponAv, PAUSA + 100); for (const i of l) await alm.guarda('avisos/' + b.j[i].uid, { b: b.id, k, de: soyYo().nombre, t: h, n, r });
}
document.addEventListener('click', e => { const t = e.target.closest?.('[data-cie],[data-avisa],#pruebaS'); if (!t) return; if (t.dataset.cie) { clearTimeout(avCie); $('#cartel').hidden = true; } else if (t.dataset.avisa) avisale(); else { despS(); setTimeout(() => { if (!suena()) aviso('Este móvil no deja sonar a la app'); }, 150); } });
