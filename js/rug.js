// The rug: how tall each stripe is, and the rug as a picture to keep.
export const kindOf = e => e.a ?? 'walk';
export const height = e => e.k === 'w' ? Math.min(46, 14 + e.min / 2) : Math.max(18, (e.g?.length || 1) * 6);
const groups = e => e.g?.length ? e.g : ['calm'];

/** The whole rug as an SVG, newest at the top. `color` turns the name of a stripe into its colour. */
export function rugSvg(log, color) {
  const W = 1000, M = 60, F = 44, linen = color('balance'); let y = M + F, body = '';
  const row = (h, c) => { body += `<rect x="${M}" y="${y.toFixed(1)}" width="${W - 2 * M}" height="${(h + .4).toFixed(1)}" fill="${c}"/>`; y += h; };
  for (const e of [...log].reverse()) {
    const h = height(e) * 2;
    if (e.k === 'w') { row(6, linen); row(h - 12, color(kindOf(e))); row(6, linen); }
    else for (const [i, g] of groups(e).entries()) { const s = h / groups(e).length; if (i % 3 === 1) { row(2, linen); row(s - 2, color(g)); } else row(s, color(g)); }
  }
  const fringe = Array.from({ length: Math.floor((W - 2 * M) / 14) }, (_, i) => `M${M + 8 + i * 14} ${M}v${F}M${M + 8 + i * 14} ${y.toFixed(1)}v${F}`).join(''), H = Math.round(y + F + M);
  return { width: W, height: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><pattern id="w" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M10 0h1.500v12H10z" fill="#000" fill-opacity=".09"/><path d="M11.500 0h.5v12h-.5z" fill="#fff" fill-opacity=".12"/></pattern></defs><rect width="100%" height="100%" fill="#fff6df"/><path d="${fringe}" stroke="#cdb88a" stroke-width="3"/>${body}<rect x="${M}" y="${M + F}" width="${W - 2 * M}" height="${(y - M - F).toFixed(1)}" fill="url(#w)"/></svg>` };
}
/** Turns the picture into a PNG. Very long rugs are scaled down to what browsers can draw. */
export async function rugPng({ svg, width, height: h }) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 8000 / h), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(width * k)); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
