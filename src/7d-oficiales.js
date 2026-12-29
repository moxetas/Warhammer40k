// ---- Documentos oficiales: qué hay en la página de descargas de Warhammer Community y su enlace. Se abren allí: la app no los copia
const OFI = 'https://www.warhammer-community.com/es-es/downloads/warhammer-40000/', urlOf = f => 'https://assets.warhammer-community.com/' + encodeURIComponent(f);
const botOf = (d, l, t) => d[l] ? `<a class="btn" href="${esc(urlOf(d[l][0]))}" target="_blank" rel="noopener noreferrer">${t} <small>${esc(d[l][2])}</small></a>` : '';
const filaOf = d => `<div class="arma docof"><div><b>${esc(d.n)}</b><small>Del ${esc((d.es || d.en)[1])}${d.es && d.en && d.es[1] !== d.en[1] ? `; en inglés, del ${esc(d.en[1])}` : ''}</small></div><div class="fila">${botOf(d, 'es', 'Español')}${botOf(d, 'en', 'Inglés')}</div></div>`;
function oficiales() {
  conDatos(['oficiales'], O => { const g = [...new Set(O.l.map(d => d.g))], f = O.f.split('-').reverse().join('/'); main.innerHTML = `${vuelta()}<a class="btn volver" href="#codex">Códex</a><h2>Documentos oficiales</h2><p>Gratis, de Warhammer Community. Se abren en su web: hace falta conexión.</p>${g.map((n, k) => `<details class="fase" ${k < 1 ? 'open' : ''}><summary>${esc(n)}</summary>${O.l.filter(d => d.g === n).map(filaOf).join('')}</details>`).join('')}<p class="nota">Lista mirada el ${f}. Si alguno no se abre, lo habrán cambiado por otro más nuevo: <a href="${OFI}" target="_blank" rel="noopener noreferrer">su página de descargas</a>.</p>`; });
}
// El pack de una facción, para su códex
async function packOf(fac) { const el = $('#packof'); try { const O = await traeCx('oficiales'), d = O.l.find(x => x.n === fac && /^(Packs|Unidades)/.test(x.g)); if (d && el?.isConnected) el.innerHTML = filaOf({ ...d, n: /^Uni/.test(d.g) ? 'Unidades antiguas (Legends)' : 'Pack oficial' }); } catch { } }
