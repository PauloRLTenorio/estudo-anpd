// "Gaveta" da fonte: abre a lei ao lado (ou embaixo, no celular) com o trecho citado marcado.
import { lei as carregarLei } from '../dados.js';
import { esc, inline } from '../refs.js';

const el = () => document.getElementById('gaveta');
const fundo = () => document.getElementById('gavetaFundo');
let ultimoFoco = null;

export function interpretarRef(ref) {
  const [lei, alvo = ''] = String(ref).split('#');
  const [a, b] = alvo.split('..');
  return { lei, de: a, ate: b || null };
}

// ids destacados: o bloco citado e tudo que está dentro dele (incisos, alíneas)
export function destacados(art, alvo) {
  const set = new Set();
  if (!alvo) return set;
  for (const b of art.blocos) {
    if (b.id === alvo || b.id.startsWith(alvo + '-')) set.add(b.id);
  }
  if (alvo === art.id) art.blocos.forEach((b) => set.add(b.id));
  return set;
}

export function htmlArtigo(art, dest, leiId) {
  const linhas = art.blocos.map((b) => {
    const marca = dest.has(b.id) ? ' marcado' : '';
    const rot = b.tipo === 'caput' ? '' : `<span class="rot">${esc(b.rotulo)}</span> `;
    const notas = (b.notas || []).length ? `<span class="nota-lei">${esc(b.notas.join(' '))}</span>` : '';
    return `<p class="bl ${b.tipo}${marca}" id="b-${esc(b.id)}" data-id="${esc(b.id)}">${rot}${inline(b.texto, { lei: leiId })}${notas}</p>`;
  }).join('');
  const sub = dest.size && !dest.has(art.id) ? '' : '';
  return `<section class="art${dest.size ? ' tem-marca' : ''}" id="a-${esc(art.id)}"><h3 class="art-tit">${esc(art.rotulo)}</h3>${linhas}${sub}</section>`;
}

export async function abrirFonte(ref) {
  const { lei: id, de, ate } = interpretarRef(ref);
  const g = el(); const f = fundo();
  ultimoFoco = document.activeElement;
  g.hidden = false; f.hidden = false; document.body.classList.add('gaveta-aberta');
  g.innerHTML = '<div class="gaveta-cab"><strong>Fonte oficial</strong><button class="fechar" type="button" aria-label="Fechar">✕</button></div><div class="gaveta-corpo"><p class="carregando">Abrindo a lei…</p></div>';
  g.querySelector('.fechar').onclick = fecharFonte;
  let L;
  try { L = await carregarLei(id); } catch (e) { g.querySelector('.gaveta-corpo').innerHTML = '<p class="erro">Não consegui abrir a lei agora. Tente de novo.</p>'; return; }
  const artDe = de.split('-')[0];
  const artAte = ate ? ate.split('-')[0] : artDe;
  const i0 = L.ordem.indexOf(artDe), i1 = L.ordem.indexOf(artAte);
  const ids = L.ordem.slice(Math.max(0, Math.min(i0, i1)), Math.max(i0, i1) + 1).slice(0, 12);
  const dest = new Set();
  const corpo = ids.map((aid) => {
    const art = L.artigos[aid];
    const d = ate ? new Set(art.blocos.map((b) => b.id)) : destacados(art, de);
    d.forEach((x) => dest.add(x));
    return htmlArtigo(art, d, id);
  }).join('');
  const prim = L.artigos[ids[0]], ult = L.artigos[ids[ids.length - 1]];
  const rotulo = ate ? `${prim.rotulo} a ${L.artigos[artAte].rotulo}` : tituloRef(L, de);
  const ant = L.ordem[L.ordem.indexOf(ids[0]) - 1], prox = L.ordem[L.ordem.indexOf(ids[ids.length - 1]) + 1];
  g.innerHTML = `
    <div class="gaveta-cab"><div><small>${esc(L.titulo)} · ${esc(L.apelido)}</small><h2>${esc(rotulo)}</h2></div><button class="fechar" type="button" aria-label="Fechar">✕</button></div>
    <div class="gaveta-corpo lei-corpo">${corpo}</div>
    <div class="gaveta-pe">
      <button class="btn sec peq" type="button" data-nav="${esc(ant || '')}" ${ant ? '' : 'disabled'}>← ${ant ? esc(L.artigos[ant].rotulo) : ''}</button>
      <a class="btn peq" href="#/lei/${esc(id)}?ref=${esc(de)}" data-fechar>Ver a lei completa</a>
      <a class="btn sec peq" href="${esc(L.url)}#${esc(artDe)}" target="_blank" rel="noopener noreferrer">Planalto ↗</a>
      <button class="btn sec peq" type="button" data-nav="${esc(prox || '')}" ${prox ? '' : 'disabled'}>${prox ? esc(L.artigos[prox].rotulo) : ''} →</button>
    </div>`;
  g.querySelector('.fechar').onclick = fecharFonte;
  g.querySelectorAll('[data-fechar]').forEach((a) => a.addEventListener('click', fecharFonte));
  g.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => b.dataset.nav && abrirFonte(`${id}#${b.dataset.nav}`)));
  const alvoEl = g.querySelector('.bl.marcado') || g.querySelector('.art');
  if (alvoEl) setTimeout(() => alvoEl.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60);
  g.querySelector('.fechar').focus({ preventScroll: true });
}

export function tituloRef(L, alvo) {
  const art = L.artigos[alvo.split('-')[0]]; if (!art) return alvo;
  const b = art.blocos.find((x) => x.id === alvo);
  if (!b || b.tipo === 'caput') return art.rotulo;
  const partes = alvo.split('-').slice(1);
  const rots = partes.map((p) => (p === 'pu' ? 'parágrafo único' : p[0] === 'p' ? `§ ${p.slice(1)}º` : p[0] === 'i' ? `inciso ${p.slice(1)}` : p[0] === 'a' ? `alínea ${p.slice(1).toLowerCase()}` : p));
  return `${art.rotulo}, ${rots.join(', ')}`;
}

export function fecharFonte() {
  el().hidden = true; fundo().hidden = true; document.body.classList.remove('gaveta-aberta');
  if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true });
}

export function iniciarGaveta() {
  fundo().addEventListener('click', fecharFonte);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el().hidden) fecharFonte(); });
  // qualquer chip de fonte, em qualquer lugar do site
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a.ref[data-ref]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
    e.preventDefault(); abrirFonte(a.dataset.ref);
  });
}
