// ---- Mis miniaturas: lo que cada uno tiene en casa, de la facción que sea
const colDe = uid => limpiaC(nube.colecciones[uid] || {}).u;
// Cómo se reparten n miniaturas en unidades que se puedan jugar: { l: tamaños, sob: las que sobran }
function reparte(f, n) {
  const t = f.pts?.length ? f.pts.map(x => x[0]) : [1], a = t[0], b = t.at(-1); let k = Math.ceil(n / b); if (k * a > n) k = Math.floor(n / a); if (!k) return { l: [], sob: n };
  let q = Math.min(n, k * b); const l = []; for (let i = k; i > 0; i--) { const x = Math.min(b, q - a * (i - 1)); l.push(x); q -= x; } return { l, sob: n - l.reduce((s, x) => s + x, 0) };
}
const ptsCol = (f, n) => reparte(f, n).l.reduce((s, x, i) => s + precioF(f, x, f.faccion, i + 1), 0);
function miniaturas() { main.innerHTML = '<h2>Mis miniaturas</h2>'; }
