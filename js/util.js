export { esc } from './refs.js';

export function parseHashRota() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [caminho, qs = ''] = h.split('?');
  const partes = caminho.split('/').filter(Boolean).map(decodeURIComponent);
  const q = Object.fromEntries(new URLSearchParams(qs));
  return { partes, q };
}
