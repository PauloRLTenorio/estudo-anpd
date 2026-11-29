// Biblioteca de leis: lista e leitor da lei completa (com busca e o trecho citado marcado).
import * as D from '../dados.js';
import { esc, inline, texto } from '../refs.js';
import { htmlArtigo, destacados } from '../ui/gaveta.js';

export async function telaLeis(app, [id], q) {
  const ix = await D.iniciarLeis();
  if (!id) {
    app.innerHTML = `<h1>Leis</h1><p class="sub">O texto oficial (Planalto), organizado por artigos. Cada artigo citado nas aulas abre aqui com o trecho marcado.</p>
      <div class="grade">${ix.leis.map((l) => `<a class="card lei-card" href="#/lei/${esc(l.id)}"><strong>${esc(l.titulo)}</strong><span>${esc(l.apelido)}</span></a>`).join('')}</div>
      <p class="mini">Texto convertido do site do Planalto em 29/11/2026. Para uso oficial, confira sempre a versão vigente no Planalto.</p>`;
    return;
  }
  const L = await D.lei(id).catch(() => null);
  if (!L) { app.innerHTML = '<p class="vazio">Lei não encontrada. <a href="#/leis">Ver leis</a></p>'; return; }
  const alvo = q.ref || '';
  const alvoArt = alvo.split('..')[0].split('-')[0];
  app.innerHTML = `
    <p class="sub"><a href="#/leis">← Leis</a></p>
    <h1>${esc(L.titulo)} <small class="apelido">${esc(L.apelido)}</small></h1>
    <p class="sub">${inline(L.ementa || '', {})}</p>
    <div class="filtros"><input id="busca" type="search" placeholder="Buscar na lei (palavra ou número do artigo)…" aria-label="Buscar na lei"><a class="btn sec peq" href="${esc(L.url)}" target="_blank" rel="noopener noreferrer">Abrir no Planalto ↗</a></div>
    <div class="lei-layout"><nav class="lei-sumario" aria-label="Sumário">${L.capitulos.map((c) => `<details ${c.artigos.includes(alvoArt) ? 'open' : ''}><summary>${esc(c.rotulo)}${c.titulo ? ' · ' + esc(c.titulo) : ''}</summary>${c.artigos.map((a) => `<a href="#/lei/${esc(id)}?ref=${esc(a)}" data-a="${esc(a)}">${esc(L.artigos[a].rotulo)}</a>`).join('')}</details>`).join('')}</nav>
    <div class="lei-corpo" id="corpoLei">${L.capitulos.map((c) => `${c.rotulo ? `<h2 class="cap-tit">${esc(c.rotulo)}${c.titulo ? ' · ' + esc(c.titulo) : ''}</h2>` : ''}${c.artigos.map((a) => { const art = L.artigos[a]; const d = a === alvoArt ? (alvo.includes('..') ? new Set(art.blocos.map((b) => b.id)) : destacados(art, alvo)) : new Set(); return htmlArtigo(art, d, id); }).join('')}`).join('')}</div></div>`;
  const alvoEl = app.querySelector('.bl.marcado') || (alvoArt ? app.querySelector(`#a-${CSS.escape(alvoArt)}`) : null);
  if (alvoEl) setTimeout(() => alvoEl.scrollIntoView({ block: 'center' }), 80);
  const busca = app.querySelector('#busca');
  busca.addEventListener('input', () => {
    const t = busca.value.trim().toLowerCase();
    app.querySelectorAll('#corpoLei .art').forEach((s) => { const mostra = !t || s.textContent.toLowerCase().includes(t) || (/^\d+$/.test(t) && s.id === `a-art${t}`); s.hidden = !mostra; });
    app.querySelectorAll('#corpoLei .cap-tit').forEach((h) => { h.hidden = !!t; });
  });
}
