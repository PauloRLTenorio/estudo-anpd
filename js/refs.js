// Texto rico + links automáticos de fonte.
// "art. 9º, § 1º" vira um chip que abre a lei com o trecho marcado. O contexto (qual lei) vem da aula,
// e muda com menções como "Decreto 12.880" ou "da LGPD". Outras leis (ECA, CDC, Marco Civil…) ficam sem chip.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let IDS = {}; // { l15211: Set(ids), ... }  (carregado de leis/indice.json)
export function definirIndice(ids) { IDS = Object.fromEntries(Object.entries(ids).map(([k, v]) => [k, new Set(v)])); }

const SEQ = String.raw`\d+[º°]?(?:-[A-Z])?(?:\s*(?:,|e|a)\s*\d+[º°]?(?:-[A-Z])?)*`;
const TAIL = String.raw`(?:,?\s*caput)?(?:,?\s*(?:§\s*\d+[º°]?|parágrafo único))?(?:,?\s*(?:inciso\s+)?([IVX]{1,6}(?:\s*(?:a|e|,)\s*[IVX]{1,6})*)(?![\wÀ-ÿ]))?`;
const RE = new RegExp(
  String.raw`(?<c880>Decreto\s+(?:n[º°]\s*)?12\.880(?:\/2026)?)|(?<c622>Decreto\s+(?:n[º°]\s*)?12\.622(?:\/2025)?)|(?<c152>Lei\s+(?:n[º°]\s*)?15\.211(?:\/2025)?|ECA Digital|[Ee]sta [Ll]ei)|(?<clgpd>LGPD|Lei\s+(?:n[º°]\s*)?13\.709(?:\/2018)?)|(?<art>\b[Aa]rts?\.\s*(?<seq>${SEQ})(?<tail>${TAIL}))`,
  'g');

function romano(s) { return s ? s.trim().split(/\s*(?:a|e|,)\s*/)[0] : ''; }

function escolherId(lei, art, par, rom, tailTxt) {
  const set = IDS[lei]; if (!set) return null;
  const cands = [];
  if (par && rom) cands.push(`${art}-${par}-i${rom}`);
  if (par) cands.push(`${art}-${par}`);
  if (rom) cands.push(`${art}-i${rom}`);
  cands.push(art);
  return cands.find((c) => set.has(c)) || null;
}

function leiPeloSufixo(resto, atual) {
  const m = resto.match(/^(?:,?\s*caput,?)?\s*,?\s*(?:d[aeo]s?|na|no)\s+(.{0,48})/i);
  if (!m) return atual;
  const t = m[1];
  if (/^(LGPD|Lei Geral de Proteção|Lei\s+(?:n[º°]\s*)?13\.709)/i.test(t)) return 'l13709';
  if (/^(Lei\s+(?:n[º°]\s*)?15\.211|ECA Digital)/i.test(t)) return 'l15211';
  if (/^Decreto\s+(?:n[º°]\s*)?12\.880/i.test(t)) return 'd12880';
  if (/^Decreto\s+(?:n[º°]\s*)?12\.622/i.test(t)) return 'd12622';
  if (/^(ECA\b|Estatuto|CDC|Código|Marco Civil|Lei\s|Decreto|Constituição|CF\b|Medida|Resolução|Portaria|Instrução)/i.test(t)) return null;
  return atual;
}

const T0 = '', T1 = '', T2 = '';
export function linkarRefs(texto, leiPadrao = 'l15211') {
  let ctx = leiPadrao, saida = '', ultimo = 0, m;
  RE.lastIndex = 0;
  while ((m = RE.exec(texto))) {
    const g = m.groups;
    if (g.c880) { ctx = 'd12880'; continue; }
    if (g.c622) { ctx = 'd12622'; continue; }
    if (g.c152) { ctx = 'l15211'; continue; }
    if (g.clgpd) { ctx = 'l13709'; continue; }
    if (!g.art) continue;
    const fim = m.index + m[0].length;
    const lei = leiPeloSufixo(texto.slice(fim, fim + 70), ctx);
    if (!lei) continue;
    const tail = g.tail || '';
    const par = /parágrafo único/i.test(tail) ? 'pu' : (tail.match(/§\s*(\d+)/) || [])[1] ? 'p' + tail.match(/§\s*(\d+)/)[1] : '';
    const rom = romano(m[0].match(new RegExp(TAIL + '$'))?.[1] || '');
    const nums = [...g.seq.matchAll(/(\d+)[º°]?(-([A-Z]))?/g)].map((x) => `art${x[1]}${x[3] || ''}`);
    const ehIntervalo = /\d[º°]?(?:-[A-Z])?\s*a\s*\d/.test(g.seq) && nums.length === 2;
    let ref = null;
    if (ehIntervalo) {
      if (IDS[lei]?.has(nums[0]) && IDS[lei]?.has(nums[1])) ref = `${lei}#${nums[0]}..${nums[1]}`;
    } else {
      const alvo = nums[nums.length - 1];
      const id = escolherId(lei, alvo, par, rom);
      if (id) ref = `${lei}#${id}`;
    }
    if (!ref) continue;
    saida += texto.slice(ultimo, m.index) + T0 + ref + T2 + m[0] + T1;
    ultimo = fim;
  }
  return saida + texto.slice(ultimo);
}

// extrai as referências citadas num texto (para mostrar "trecho da lei" nas resoluções)
export function extrairRefs(texto, leiPadrao = 'l15211') {
  const t = linkarRefs(texto, leiPadrao); const out = [];
  for (const m of t.matchAll(new RegExp(`${T0}([^${T2}]*)${T2}`, 'g'))) if (!out.includes(m[1])) out.push(m[1]);
  return out;
}

export function hrefLei(ref) {
  const [lei, alvo] = ref.split('#');
  return `#/lei/${lei}?ref=${alvo}`;
}

export function inline(s, ctx = {}) {
  let t = linkarRefs(String(s ?? ''), ctx.lei || 'l15211');
  t = esc(t);
  t = t.replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (m, a, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${a}</a>`);
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(new RegExp(`${T0}([^${T2}]*)${T2}([^${T1}]*)${T1}`, 'g'), (m, ref, disp) => `<a class="ref" href="${hrefLei(ref)}" data-ref="${ref}" title="Ver na lei">${disp}</a>`);
  return t;
}

export function texto(s) { return String(s ?? '').replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'); }
