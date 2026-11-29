// Aula em blocos (passo a passo) ou contínua. Salva o progresso de leitura.
import * as D from '../dados.js';
import { get, mudar, contar, definirPosicao } from '../store.js';
import { esc, inline, texto } from '../refs.js';
import { renderBlocos, ativar } from '../ui/blocos.js';
import { lerEmVoz, pararVoz, ouvirDisponivel, toast } from '../ui/ferramentas.js';
import { liberado } from '../conta.js';
import { blocoAcesso, ligarAcesso } from './restrito.js';

const minutos = (blocos) => Math.max(1, Math.round(JSON.stringify(blocos || []).replace(/[{}\[\]":,]|\\n/g, ' ').split(/\s+/).length / 190));

export async function telaAula(app, [id, passoStr]) {
  const pode = liberado();
  const [a, ix, qs] = await Promise.all([D.aula(id).catch(() => null), D.indice(), pode ? D.todasQuestoes() : Promise.resolve([])]);
  if (!a) { app.innerHTML = '<p class="vazio">Aula não encontrada. <a href="#/aulas">Ver aulas</a></p>'; return; }
  const qmap = new Map(qs.map((q) => [q.id, q]));
  const nPassos = a.passos.length; // o último "passo" é o fechamento
  const total = nPassos + 1;
  const modoPasso = get().ajustes.passo;
  const ctx = { lei: a.lei || 'l15211' };
  const mapa = ix.mapas.find((m) => m.aula === a.id || (m.modulo === a.modulo && !m.aula));
  const irmas = ix.aulas.filter((x) => x.modulo === a.modulo).sort((x, y) => x.ordem - y.ordem);
  const pos = irmas.findIndex((x) => x.id === a.id);
  const lido = get().leituras[a.id] || { passos: {} };
  let passo = Number.isInteger(+passoStr) ? Math.min(Math.max(+passoStr, 0), total - 1) : Math.min(lido.ultimo || 0, total - 1);
  if (passoStr === undefined && lido.fim) passo = 0;

  const cab = `
    <p class="sub"><a href="#/aulas">← Aulas</a> · ${esc(a.modulo === 'eca-digital' ? 'ECA Digital' : a.modulo)} · ${a.tempo} min</p>
    <h1>${esc(a.titulo)}</h1>`;

  const abertura = `
    <div class="duas-colunas">
      <section class="card em30"><h2>⚡ Em 30 segundos</h2>${a.em30 ? `<ul>${a.em30.map((i) => `<li>${inline(i, ctx)}</li>`).join('')}</ul>` : ''}</section>
      ${a.porqueANPD ? `<section class="card anpd"><h2>🛡️ Por que importa para a ANPD</h2><p>${inline(a.porqueANPD, ctx)}</p></section>` : ''}
    </div>`;

  function corpoPasso(n) {
    if (n < nPassos) {
      const p = a.passos[n];
      return `<h2 class="passo-tit">${esc(p.titulo)} <span class="tag">${minutos(p.blocos)} min</span></h2>${renderBlocos(p.blocos, ctx)}`;
    }
    const r = a.fechamento || {};
    const cartoesAula = r.cartoes ? 'sim' : '';
    return `<h2 class="passo-tit">Fechamento</h2>
      <p>Antes de sair, tente <strong>explicar com as suas palavras</strong> (em voz alta ou no papel) cada item abaixo. O que travar, volte ao bloco indicado.</p>
      <ul class="checklist">${(r.checklist || a.em30 || []).map((c, i) => `<li><label><input type="checkbox" data-chk="${i}"> <span>${inline(typeof c === 'string' ? c : c.texto, ctx)}</span></label></li>`).join('')}</ul>
      ${r.caso ? renderBlocos([{ t: 'caso', ...r.caso }], ctx) : ''}
      <div class="acoes grande">
        ${pode && cartoesAula ? `<a class="btn" href="#/cartoes?aula=${esc(a.id)}">🗂 Revisar cartões desta aula</a>` : ''}
        ${mapa ? `<a class="btn sec" href="#/mapa/${esc(mapa.id)}">🧠 Ver o mapa mental</a>` : ''}
        ${pode ? `<a class="btn sec" href="#/questoes?aula=${esc(a.id)}">✍️ Treinar questões desta aula</a>` : ''}
      </div>
      ${pode ? '<div class="acoes grande"><button class="btn ok" id="concluir" type="button">✔ Marcar aula como concluída</button></div>' : `<section class="card aviso-conta"><strong>🔒 Cartões, questões e acompanhamento do progresso são restritos.</strong> Nada é guardado neste navegador. Para usar, peça acesso ao dono pelo WhatsApp e entre com o Google.${blocoAcesso()}</section>`}
      ${(a.fontes || []).length ? `<div class="fontes"><strong>Fontes desta aula</strong><ul>${a.fontes.map((f) => `<li>${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.rotulo)} ↗</a>` : esc(f.rotulo)}</li>`).join('')}</ul></div>` : ''}`;
  }

  const bolinhas = (atual) => Array.from({ length: total }, (_, n) => `<a class="ponto ${n === atual ? 'atual' : ''} ${lido.passos[n] ? 'feito' : ''}" href="#/aula/${esc(a.id)}/${n}" title="${esc(n < nPassos ? a.passos[n].titulo : 'Fechamento')}" aria-label="Bloco ${n + 1} de ${total}"${n === atual ? ' aria-current="step"' : ''}>${n + 1}</a>`).join('');

  function marcar(n) { mudar((e) => { const l = (e.leituras[a.id] ||= { passos: {} }); if (!l.passos[n]) contar('p'); l.passos[n] = true; l.ultimo = n; }, { silencioso: true }); }

  if (modoPasso) {
    definirPosicao(`#/aula/${a.id}/${passo}`, `${a.titulo} · bloco ${passo + 1}`);
    mudar((e) => { (e.leituras[a.id] ||= { passos: {} }).ultimo = passo; }, { silencioso: true });
    app.innerHTML = `
      <article class="aula" data-aula="${esc(a.id)}">
        ${cab}
        ${passo === 0 ? abertura : ''}
        <nav class="pontos" aria-label="Blocos da aula">${bolinhas(passo)}</nav>
        <div class="barra" aria-hidden="true"><i style="width:${Math.round(((passo + 1) / total) * 100)}%"></i></div>
        <div class="passo-corpo card">${corpoPasso(passo)}</div>
        <div class="ferr-passo">
          ${ouvirDisponivel() ? '<button class="btn sec peq" id="ouvir" type="button">🔊 Ouvir este bloco</button>' : ''}
          <button class="btn sec peq" id="verTudo" type="button">Ver a aula inteira de uma vez</button>
        </div>
        <div class="nav-aula">
          ${passo > 0 ? `<a class="btn sec" href="#/aula/${esc(a.id)}/${passo - 1}">← Bloco anterior</a>` : '<span></span>'}
          ${passo < total - 1 ? `<a class="btn" id="prox" href="#/aula/${esc(a.id)}/${passo + 1}">Próximo bloco →</a>` : (pos < irmas.length - 1 ? `<a class="btn" href="#/aula/${esc(irmas[pos + 1].id)}/0">Próxima aula →</a>` : '<span></span>')}
        </div>
      </article>`;
    ativar(app, { qmap, lei: ctx.lei, bloqueado: !pode });
    marcar(passo);
    app.querySelector('#prox')?.addEventListener('click', () => marcar(passo));
    app.querySelector('#verTudo')?.addEventListener('click', () => { mudar((e) => { e.ajustes.passo = false; }); location.hash = `#/aula/${a.id}`; });
    app.querySelector('#ouvir')?.addEventListener('click', () => lerEmVoz(app.querySelector('.passo-corpo').innerText));
    document.onkeydown = (ev) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || ev.metaKey || ev.ctrlKey) return;
      if (ev.key === 'ArrowRight' && passo < total - 1) { marcar(passo); location.hash = `#/aula/${a.id}/${passo + 1}`; }
      if (ev.key === 'ArrowLeft' && passo > 0) location.hash = `#/aula/${a.id}/${passo - 1}`;
    };
  } else {
    definirPosicao(`#/aula/${a.id}`, a.titulo);
    app.innerHTML = `
      <article class="aula" data-aula="${esc(a.id)}">
        ${cab}${abertura}
        <div class="ferr-passo"><button class="btn sec peq" id="porPasso" type="button">Voltar ao modo bloco a bloco</button></div>
        ${Array.from({ length: total }, (_, n) => `<section class="card passo-corpo" id="p${n}">${corpoPasso(n)}</section>`).join('')}
      </article>`;
    ativar(app, { qmap, lei: ctx.lei, bloqueado: !pode });
    app.querySelector('#porPasso').onclick = () => { mudar((e) => { e.ajustes.passo = true; }); location.hash = `#/aula/${a.id}/0`; };
    for (let n = 0; n < total; n++) marcar(n);
  }

  const btn = app.querySelector('#concluir');
  if (btn) {
    if (lido.fim) { btn.textContent = '✔ Aula concluída (clique para desfazer)'; }
    btn.addEventListener('click', () => {
      const jaFim = !!get().leituras[a.id]?.fim;
      mudar((e) => { const l = (e.leituras[a.id] ||= { passos: {} }); l.fim = jaFim ? undefined : Date.now(); });
      btn.textContent = jaFim ? '✔ Marcar aula como concluída' : '✔ Aula concluída (clique para desfazer)';
      if (!jaFim) toast('Aula concluída! Agora vale revisar os cartões e treinar as questões.', 4500);
    });
  }
  ligarAcesso(app);
  app.querySelectorAll('[data-chk]').forEach((c) => c.addEventListener('change', () => c.closest('li').classList.toggle('ok', c.checked)));
}
