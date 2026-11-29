// Renderização dos blocos de uma aula. Cada bloco é um objeto { t: 'tipo', ... } no JSON da aula.
import { esc, inline, extrairRefs } from '../refs.js';
import { registrar } from '../respostas.js';
import { contar } from '../store.js';
import { toast } from './ferramentas.js';
import { linkWhatsApp } from '../conta.js';

const ROTULO_CAIXA = {
  prova: ['🎯', 'Cai na prova'], atencao: ['⚠️', 'Atenção'], dica: ['💡', 'Para memorizar'], exemplo: ['🧩', 'Exemplo'],
  info: ['ℹ️', 'Entenda'], analogia: ['🪄', 'Pense assim'], anpd: ['🛡️', 'Na prática da ANPD'],
};

const lista = (itens, ctx, tag = 'ul') => `<${tag}>${(itens || []).map((i) => `<li>${inline(i, ctx)}</li>`).join('')}</${tag}>`;

export function renderBlocos(blocos, ctx = {}) {
  return (blocos || []).map((b) => renderBloco(b, ctx)).join('');
}

export function renderBloco(b, ctx = {}) {
  switch (b.t) {
    case 'p': return `<p>${inline(b.texto, ctx)}</p>`;
    case 'h3': return `<h3>${inline(b.texto, ctx)}</h3>`;
    case 'lista': return lista(b.itens, ctx);
    case 'num': return lista(b.itens, ctx, 'ol');
    case 'caixa': {
      const tipo = ROTULO_CAIXA[b.tipo] ? b.tipo : 'info';
      const [ico, nome] = ROTULO_CAIXA[tipo];
      return `<aside class="caixa ${tipo}"><div class="caixa-tit"><span aria-hidden="true">${ico}</span> ${inline(b.titulo || nome, ctx)}</div>${(b.paragrafos || (b.texto ? [b.texto] : [])).map((p) => `<p>${inline(p, ctx)}</p>`).join('')}${b.itens ? lista(b.itens, ctx) : ''}</aside>`;
    }
    case 'lei': return `<blockquote class="lei"><span class="art">${inline(b.ref, ctx)}</span>${inline(b.texto, ctx)}</blockquote>`;
    case 'tabela': return `<div class="tabela" role="region" tabindex="0" aria-label="Tabela"><table><thead><tr>${(b.cab || []).map((c) => `<th>${inline(c, ctx)}</th>`).join('')}</tr></thead><tbody>${(b.linhas || []).map((l) => `<tr>${l.map((c) => `<td>${inline(c, ctx)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'svg': return `<figure class="figura" data-svg="${esc(b.arquivo)}"><div class="figura-corpo" role="img" aria-label="${esc(b.alt || '')}"><p class="carregando">Carregando figura…</p></div>${b.legenda ? `<figcaption>${inline(b.legenda, ctx)}</figcaption>` : ''}</figure>`;
    case 'passos': return `<ol class="passos-seq">${(b.itens || []).map((i, n) => `<li><span class="n">${n + 1}</span><div>${inline(i, ctx)}</div></li>`).join('')}</ol>`;
    case 'comparar': return `<div class="comparar">${(b.colunas || []).map((c) => `<div class="col"><h4>${inline(c.titulo, ctx)}</h4>${lista(c.itens, ctx)}</div>`).join('')}</div>`;
    case 'caso': return `<section class="caso"><div class="caixa-tit"><span aria-hidden="true">🔎</span> Caso prático${b.titulo ? ': ' + inline(b.titulo, ctx) : ''}</div><p>${inline(b.cenario, ctx)}</p><p class="caso-perg"><strong>Pense antes de abrir:</strong> ${inline(b.pergunta, ctx)}</p><button class="btn sec peq revelar" type="button" aria-expanded="false">Mostrar a análise</button><div class="caso-resp" hidden>${(b.resposta || []).map((p) => `<p>${inline(p, ctx)}</p>`).join('')}</div></section>`;
    case 'teste': return `<section class="teste" data-ids="${esc((b.ids || []).join(','))}"><div class="caixa-tit"><span aria-hidden="true">✍️</span> Teste rápido <small>responder ajuda a fixar</small></div><div class="teste-lista"></div></section>`;
    default: return '';
  }
}

// Liga a interatividade depois que o HTML entrou na página.
export function ativar(raiz, { qmap = new Map(), lei = 'l15211', bloqueado = false } = {}) {
  raiz.querySelectorAll('.caso .revelar').forEach((bt) => bt.addEventListener('click', () => {
    const resp = bt.parentElement.querySelector('.caso-resp'); const abrir = resp.hidden; resp.hidden = !abrir;
    bt.setAttribute('aria-expanded', String(abrir)); bt.textContent = abrir ? 'Esconder a análise' : 'Mostrar a análise';
  }));
  raiz.querySelectorAll('figure[data-svg]').forEach(async (f) => {
    try { const r = await fetch(`diagramas/${f.dataset.svg}`); const txt = await r.text(); f.querySelector('.figura-corpo').innerHTML = txt; }
    catch (e) { f.querySelector('.figura-corpo').innerHTML = '<p class="erro">Não consegui carregar a figura.</p>'; }
  });
  raiz.querySelectorAll('.teste').forEach((t) => {
    if (bloqueado) { t.classList.add('bloqueado'); t.innerHTML = `<div class="caixa-tit"><span aria-hidden="true">🔒</span> Teste rápido <small>recurso de uso pessoal</small></div><p class="mini">Os testes rápidos, as questões e os cartões são restritos ao dono do site. <a href="${linkWhatsApp()}" target="_blank" rel="noopener noreferrer">Pedir acesso pelo WhatsApp</a>.</p>`; return; }
    const lista = t.querySelector('.teste-lista');
    (t.dataset.ids || '').split(',').filter(Boolean).forEach((id) => { const q = qmap.get(id); if (q) lista.appendChild(miniQuestao(q, lei)); });
    if (!lista.children.length) t.remove();
  });
}

function miniQuestao(q, lei) {
  const ce = q.tipo !== 'ME';
  const opcoes = ce ? [['C', 'Certo'], ['E', 'Errado']] : (q.alternativas || []).map((t, i) => ['ABCDE'[i], t]);
  const w = document.createElement('div'); w.className = 'mini-q';
  w.innerHTML = `<p class="enun">${ce ? '<strong>Julgue o item. </strong>' : ''}${inline(q.enunciado, { lei })}</p>
    <div class="opcoes ${ce ? '' : 'alt'}">${opcoes.map(([v, t]) => `<button type="button" class="op" data-v="${v}">${ce ? '' : `<b>${v})</b> `}${inline(t, { lei })}</button>`).join('')}</div>
    <div class="mini-res" aria-live="polite"></div>`;
  const ini = Date.now();
  w.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => {
    const r = b.dataset.v; const ok = registrar(q, r, Date.now() - ini);
    w.querySelectorAll('.op').forEach((x) => { x.disabled = true; if (x.dataset.v === q.gabarito) x.classList.add('certa'); else if (x.dataset.v === r) x.classList.add('errada'); });
    const refs = extrairRefs(q.fonte?.rotulo || '', lei);
    w.querySelector('.mini-res').innerHTML = `<div class="resultado ${ok ? 'ok' : 'no'}"><p class="ver">${ok ? '✔ Isso mesmo!' : '✘ Não foi dessa vez.'} Gabarito: ${esc(ce ? (q.gabarito === 'C' ? 'Certo' : 'Errado') : q.gabarito)}</p><p>${inline(q.comentario || '', { lei })}</p>${q.fonte ? `<p class="sub">Fonte: ${inline(q.fonte.rotulo, { lei })}</p>` : ''}</div>`;
    if (ok) toast('Boa! Acerto registrado.', 1400);
  }));
  return w;
}
