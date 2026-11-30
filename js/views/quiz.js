// Caderno de questões: marcar → "Resolver questão" → gabarito + resolução com a lei citada,
// desempenho na questão, abas (Questões, Índice, Estatísticas, Gabarito, Configurações), pontuação normal/líquida, simulado.
import * as D from '../dados.js';
import { get, mudar, resumoQuestoes } from '../store.js';
import { registrar, alternarFavorita, salvarNota } from '../respostas.js';
import { esc, inline, extrairRefs, texto } from '../refs.js';
import { lei as carregarLei } from '../dados.js';
import { htmlArtigo, destacados, tituloRef, interpretarRef } from '../ui/gaveta.js';
import { toast } from '../ui/ferramentas.js';

const NIVEL = { 'fácil': 'Fácil', 'médio': 'Médio', 'difícil': 'Difícil' };
const fmtTempo = (ms) => { const s = Math.round((ms || 0) / 1000); return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function donut(partes, centro = '') {
  const tot = partes.reduce((s, p) => s + p.v, 0) || 1; let ang = -90;
  const arcs = partes.filter((p) => p.v > 0).map((p) => {
    const a = (p.v / tot) * 360; const r = 15.9; const c = 2 * Math.PI * r; const dash = (a / 360) * c;
    const s = `<circle r="${r}" cx="21" cy="21" fill="transparent" stroke="${p.cor}" stroke-width="6" stroke-dasharray="${dash} ${c - dash}" transform="rotate(${ang} 21 21)"/>`;
    ang += a; return s;
  }).join('');
  return `<svg viewBox="0 0 42 42" class="donut" role="img" aria-label="${esc(partes.map((p) => `${p.nome} ${p.v}`).join(', '))}"><circle r="15.9" cx="21" cy="21" fill="transparent" stroke="var(--linha)" stroke-width="6"/>${arcs}<text x="21" y="22.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor">${esc(centro)}</text></svg>`;
}

export async function telaQuestoes(app, _p, q) {
  const [todas, aulas, ix] = await Promise.all([D.todasQuestoes(), D.indice().then((i) => i.aulas), D.indice()]);
  if (!todas.length) { app.innerHTML = '<h1>Questões</h1><p class="vazio">Ainda não há questões.</p>'; return; }
  const porId = new Map(todas.map((x) => [x.id, x]));
  const aulaTit = new Map(aulas.map((a) => [a.id, a.titulo]));
  const filtro = { modulo: q.modulo || '', aula: q.aula || '', status: q.status || 'todas', tipo: q.tipo || '', nivel: q.nivel || '', ordem: q.ordem || 'ordem' };
  let aba = q.aba || 'questoes';
  let lista = [], pos = 0, marcada = null, resolvidaAgora = null, inicioQ = Date.now(), cronoCaderno = Date.now() - 0;
  let simulado = null; // { fim, ids, respostas:{}, terminou }

  function montarLista() {
    const e = get();
    let l = todas.filter((x) => (!filtro.modulo || x.modulo === filtro.modulo) && (!filtro.aula || x.aula === filtro.aula)
      && (!filtro.tipo || x.tipo === filtro.tipo) && (!filtro.nivel || x.dificuldade === filtro.nivel));
    if (filtro.status === 'novas') l = l.filter((x) => !e.respostas[x.id]?.n);
    if (filtro.status === 'erradas') l = l.filter((x) => e.respostas[x.id]?.n && !e.respostas[x.id].ok);
    if (filtro.status === 'certas') l = l.filter((x) => e.respostas[x.id]?.ok);
    if (filtro.status === 'favoritas') l = l.filter((x) => e.respostas[x.id]?.fav);
    if (filtro.status === 'anotadas') l = l.filter((x) => e.respostas[x.id]?.nota);
    l.sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
    if (filtro.ordem === 'aleatoria') for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    lista = l; pos = Math.min(pos, Math.max(0, l.length - 1)); marcada = null; resolvidaAgora = null; inicioQ = Date.now();
  }

  const caderno = () => lista.map((x) => porId.get(x.id));
  const resumo = () => resumoQuestoes(lista);

  function cabecalho() {
    const r = resumo(); const mods = ix.modulos; const aulasF = aulas.filter((a) => !filtro.modulo || a.modulo === filtro.modulo);
    return `
      <h1>Questões</h1>
      <div class="filtros" role="search">
        <select id="fMod" aria-label="Módulo"><option value="">Todos os módulos</option>${mods.map((m) => `<option value="${esc(m.id)}" ${m.id === filtro.modulo ? 'selected' : ''}>${esc(m.titulo)}</option>`).join('')}</select>
        <select id="fAula" aria-label="Aula"><option value="">Todas as aulas</option>${aulasF.map((a) => `<option value="${esc(a.id)}" ${a.id === filtro.aula ? 'selected' : ''}>${esc(a.titulo)}</option>`).join('')}</select>
        <select id="fSt" aria-label="Situação">${[['todas', 'Todas'], ['novas', 'Ainda não respondidas'], ['erradas', 'Que errei'], ['certas', 'Que acertei'], ['favoritas', 'Favoritas'], ['anotadas', 'Com anotação']].map(([v, t]) => `<option value="${v}" ${v === filtro.status ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <select id="fTipo" aria-label="Tipo"><option value="">Certo/Errado e múltipla escolha</option><option value="CE" ${filtro.tipo === 'CE' ? 'selected' : ''}>Só Certo/Errado</option><option value="ME" ${filtro.tipo === 'ME' ? 'selected' : ''}>Só múltipla escolha</option></select>
        <select id="fNivel" aria-label="Dificuldade"><option value="">Qualquer dificuldade</option>${Object.keys(NIVEL).map((n) => `<option value="${n}" ${filtro.nivel === n ? 'selected' : ''}>${NIVEL[n]}</option>`).join('')}</select>
        <select id="fOrd" aria-label="Ordem"><option value="ordem" ${filtro.ordem === 'ordem' ? 'selected' : ''}>Em ordem</option><option value="aleatoria" ${filtro.ordem === 'aleatoria' ? 'selected' : ''}>Embaralhadas</option></select>
        <button class="btn sec peq" id="bSimul" type="button">⏱ Simulado</button>
      </div>
      <div class="abas" role="tablist">${[['questoes', 'Questões'], ['indice', 'Índice'], ['estatisticas', 'Estatísticas'], ['gabarito', 'Gabarito'], ['config', 'Configurações']].map(([k, t]) => `<button role="tab" class="aba ${aba === k ? 'ativa' : ''}" data-aba="${k}" aria-selected="${aba === k}">${t}</button>`).join('')}</div>
      <p class="resumo-cad">${lista.length ? `<strong>${lista.length}</strong> questões · ${r.resolvidas} resolvidas · <span class="ok-t">${r.acertos} acertos</span> · <span class="no-t">${r.erros} erros</span>` : 'Nenhuma questão com esses filtros.'}</p>
      <div id="corpo"></div>`;
  }

  function desenhar() {
    app.innerHTML = cabecalho();
    ['fMod', 'fAula', 'fSt', 'fTipo', 'fNivel', 'fOrd'].forEach((id) => app.querySelector('#' + id).addEventListener('change', (ev) => {
      const v = ev.target.value;
      if (id === 'fMod') { filtro.modulo = v; filtro.aula = ''; } else if (id === 'fAula') filtro.aula = v; else if (id === 'fSt') filtro.status = v;
      else if (id === 'fTipo') filtro.tipo = v; else if (id === 'fNivel') filtro.nivel = v; else filtro.ordem = v;
      pos = 0; montarLista(); desenhar();
    }));
    app.querySelectorAll('.aba').forEach((b) => b.addEventListener('click', () => { aba = b.dataset.aba; desenhar(); }));
    app.querySelector('#bSimul').onclick = abrirSimulado;
    ({ questoes: abaQuestao, indice: abaIndice, estatisticas: abaStats, gabarito: abaGabarito, config: abaConfig })[aba]();
  }

  // ---------- aba Questões ----------
  function abaQuestao() {
    const el = app.querySelector('#corpo');
    if (!lista.length) { el.innerHTML = '<p class="vazio">Nenhuma questão com esses filtros.</p>'; return; }
    const it = lista[pos]; const e = get(); const h = e.respostas[it.id] || {};
    const ce = it.tipo !== 'ME';
    const opcoes = ce ? [['C', 'Certo'], ['E', 'Errado']] : (it.alternativas || []).map((t, i) => ['ABCDE'[i], t]);
    const feita = resolvidaAgora === it.id;
    const aulaT = aulaTit.get(it.aula) || '';
    const ctx = { lei: leiDaAula(it) };
    const riscadas = riscos.get(it.id) || new Set();
    el.innerHTML = `
      <article class="card questao" data-id="${esc(it.id)}">
        <div class="q-topo">
          <div class="q-id"><strong>Questão ${pos + 1} de ${lista.length}</strong> <span class="mini">(${resumo().resolvidas} resolvidas, ${resumo().acertos} acertos e ${resumo().erros} erros)</span></div>
          <div class="q-icones">
            <button class="ic" id="icRes" type="button" title="Ver resolução" aria-label="Ver resolução" ${feita ? '' : 'disabled'}>🎓</button>
            <button class="ic" id="icLei" type="button" title="Abrir a lei citada" aria-label="Abrir a lei citada">📖</button>
            <button class="ic ${h.fav ? 'on' : ''}" id="icFav" type="button" title="Favoritar" aria-pressed="${!!h.fav}">${h.fav ? '★' : '☆'}</button>
            <button class="ic ${h.nota ? 'on' : ''}" id="icNota" type="button" title="Anotação" aria-label="Anotação">✎</button>
            <button class="ic" id="icDes" type="button" title="Desempenho nesta questão" aria-label="Desempenho nesta questão">◔</button>
          </div>
        </div>
        <div class="q-materia"><span>Matéria: <strong>Direito Digital</strong></span> <span>Assunto: <a href="#/aula/${esc(it.aula)}">${esc(aulaT)}</a></span></div>
        <div class="q-origem"><span class="tag">#${esc(it.id)}</span> <span class="tag">Elaborada para o Estudo ANPD · estilo Cebraspe</span> <span class="tag nivel-${esc(it.dificuldade || '')}">${esc(NIVEL[it.dificuldade] || '')}</span></div>
        <div class="q-enun">${ce ? '<p><strong>Julgue o item a seguir.</strong></p>' : ''}<p>${inline(it.enunciado, ctx)}</p></div>
        <div class="opcoes ${ce ? 'ce' : 'alt'}" role="radiogroup" aria-label="Respostas">
          ${opcoes.map(([v, t]) => {
            let cls = ''; if (feita) { if (v === it.gabarito) cls = 'certa'; else if (v === marcada) cls = 'errada'; } else if (v === marcada) cls = 'sel';
            return `<div class="op-linha ${riscadas.has(v) ? 'riscada' : ''}"><button type="button" class="op ${cls}" role="radio" aria-checked="${v === marcada}" data-v="${v}" ${feita ? 'disabled' : ''}><span class="bola">${v}</span><span class="op-txt">${ce ? esc(t) : inline(t, ctx)}</span></button>${!ce && !feita ? `<button type="button" class="riscar" data-r="${v}" title="Riscar alternativa" aria-label="Riscar alternativa ${v}">✂</button>` : ''}</div>`;
          }).join('')}
        </div>
        ${feita ? veredito(it, marcada, ctx) : `<div class="acoes"><button class="btn ok" id="resolver" type="button" ${marcada ? '' : 'disabled'}>Resolver questão</button><button class="btn sec" id="branco" type="button" title="Cebraspe não penaliza item em branco">Deixar em branco</button></div>`}
        <div id="extra"></div>
        <div class="q-nav">
          <button class="btn sec peq" id="ant" type="button" ${pos === 0 ? 'disabled' : ''}>← Anterior</button>
          <button class="btn sec peq" id="shuf" type="button" title="Embaralhar o caderno">🔀</button>
          <button class="btn sec peq" id="irpara" type="button" title="Ir para a questão número…">Ir para…</button>
          <button class="btn sec peq" id="refaz" type="button" title="Refazer esta questão" ${h.n ? '' : 'disabled'}>↻ Refazer</button>
          <button class="btn peq" id="prox" type="button" ${pos >= lista.length - 1 ? 'disabled' : ''}>Próxima →</button>
        </div>
        <p class="mini atalhos">Atalhos: <kbd>C</kbd>/<kbd>E</kbd> ou <kbd>A</kbd>–<kbd>E</kbd> marcam · <kbd>Enter</kbd> resolve · <kbd>←</kbd>/<kbd>→</kbd> navegam · <kbd>F</kbd> favorita · <kbd>R</kbd> resolução</p>
      </article>`;
    ligarQuestao(it, ce);
  }

  const riscos = new Map();
  function leiDaAula(it) { return 'l15211'; }

  function veredito(it, marcadaV, ctx) {
    const ce = it.tipo !== 'ME'; const ok = marcadaV === it.gabarito;
    return `<div class="resultado ${ok ? 'ok' : 'no'}" role="status"><p class="ver">${ok ? '✔ Você acertou!' : '✘ Você errou!'} Gabarito: <strong>${esc(ce ? (it.gabarito === 'C' ? 'Certo' : 'Errado') : it.gabarito)}</strong>. <button class="link" id="verRes" type="button">Ver resolução</button></p></div>`;
  }

  async function resolucao(it) {
    const ctx = { lei: leiDaAula(it) };
    const refs = extrairRefs((it.fonte?.rotulo || '') + ' ' + (it.comentario || ''), ctx.lei).slice(0, 3);
    let trechos = '';
    for (const ref of refs) {
      const { lei: lid, de, ate } = interpretarRef(ref);
      try {
        const L = await carregarLei(lid); const art = L.artigos[de.split('-')[0]]; if (!art) continue;
        const d = ate ? new Set() : destacados(art, de);
        const alvoBlocos = art.blocos.filter((b) => d.has(b.id));
        if (!alvoBlocos.length) continue;
        trechos += `<blockquote class="lei"><span class="art">${esc(L.titulo)} · ${esc(tituloRef(L, de))}</span>${alvoBlocos.map((b) => `<p>${b.rotulo ? `<span class="rot">${esc(b.rotulo)}</span> ` : ''}${inline(b.texto, { lei: lid })}</p>`).join('')}<a class="ref" href="#/lei/${esc(lid)}?ref=${esc(de)}" data-ref="${esc(ref)}">Abrir na lei, com o trecho marcado →</a></blockquote>`;
      } catch (e) { /* sem trecho */ }
    }
    return `<section class="resolucao"><div class="tabs-res"><span class="aba ativa">Comentário em texto</span></div>
      <p class="autor"><strong>Gabarito: ${esc(it.tipo === 'ME' ? it.gabarito : (it.gabarito === 'C' ? 'Certo' : 'Errado'))}.</strong></p>
      <p>${inline(it.comentario || '', ctx)}</p>${trechos}
      ${it.fonte ? `<p class="sub">Fonte: ${inline(it.fonte.rotulo, ctx)}${it.fonte.url ? ` · <a href="${esc(it.fonte.url)}" target="_blank" rel="noopener noreferrer">Planalto ↗</a>` : ''}</p>` : ''}
      <p class="mini">Comentário elaborado por IA a partir do texto oficial. Confira a lei antes de decorar.</p></section>`;
  }

  function desempenhoQuestao(it) {
    const h = get().respostas[it.id];
    if (!h || !h.n) return '<div class="desemp"><p class="vazio">Você ainda não resolveu esta questão.</p></div>';
    const hist = (h.hist || []).slice().reverse();
    return `<div class="desemp"><h3>Meu desempenho nesta questão</h3><div class="dois">
      <div>${donut([{ nome: 'Acertos', v: h.acertos, cor: 'var(--ok)' }, { nome: 'Erros', v: h.n - h.acertos, cor: 'var(--erro)' }], `${pct(h.acertos, h.n)}%`)}</div>
      <ul class="mini-lista"><li>Total de resoluções: <strong>${h.n}</strong></li><li>Acertos: ${h.acertos} · Erros: ${h.n - h.acertos}</li><li>Dificuldade atribuída: ${esc(NIVEL[it.dificuldade] || '—')}</li></ul></div>
      <ul class="hist">${hist.map((x) => `<li>${new Date(x.t).toLocaleDateString('pt-BR')} — <strong class="${x.ok ? 'ok-t' : 'no-t'}">${x.ok ? 'Acertou' : 'Errou'}</strong> <span class="mini">(${Math.round((x.ms || 0) / 1000)} s)</span></li>`).join('')}</ul></div>`;
  }

  function ligarQuestao(it, ce) {
    const el = app.querySelector('#corpo'); const extra = el.querySelector('#extra');
    el.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => { marcada = b.dataset.v; abaQuestao(); el.querySelector(`.op[data-v="${marcada}"]`)?.focus(); }));
    el.querySelectorAll('.riscar').forEach((b) => b.addEventListener('click', () => { const s = riscos.get(it.id) || new Set(); const v = b.dataset.r; s.has(v) ? s.delete(v) : s.add(v); riscos.set(it.id, s); abaQuestao(); }));
    const resolver = el.querySelector('#resolver');
    if (resolver) resolver.onclick = () => resolverAgora(it);
    const branco = el.querySelector('#branco'); if (branco) branco.onclick = () => { toast('Item deixado em branco (não entra na pontuação).', 1800); if (pos < lista.length - 1) { pos++; marcada = null; resolvidaAgora = null; inicioQ = Date.now(); abaQuestao(); } };
    el.querySelector('#ant').onclick = () => { pos--; marcada = null; resolvidaAgora = null; inicioQ = Date.now(); abaQuestao(); };
    el.querySelector('#prox').onclick = () => { pos++; marcada = null; resolvidaAgora = null; inicioQ = Date.now(); abaQuestao(); };
    el.querySelector('#shuf').onclick = () => { filtro.ordem = 'aleatoria'; pos = 0; montarLista(); desenhar(); };
    el.querySelector('#irpara').onclick = () => { const n = parseInt(prompt(`Ir para a questão (1 a ${lista.length}):`, String(pos + 1)), 10); if (n >= 1 && n <= lista.length) { pos = n - 1; marcada = null; resolvidaAgora = null; inicioQ = Date.now(); abaQuestao(); } };
    el.querySelector('#refaz').onclick = () => { marcada = null; resolvidaAgora = null; inicioQ = Date.now(); abaQuestao(); };
    el.querySelector('#icFav').onclick = () => { alternarFavorita(it.id); abaQuestao(); };
    el.querySelector('#icDes').onclick = () => { extra.innerHTML = extra.dataset.k === 'des' ? '' : desempenhoQuestao(it); extra.dataset.k = extra.dataset.k === 'des' ? '' : 'des'; };
    el.querySelector('#icLei').onclick = async () => { const r = extrairRefs((it.fonte?.rotulo || ''), leiDaAula(it))[0]; if (r) { const { abrirFonte } = await import('../ui/gaveta.js'); abrirFonte(r); } else toast('Esta questão não tem artigo vinculado.'); };
    el.querySelector('#icNota').onclick = () => {
      if (extra.dataset.k === 'nota') { extra.innerHTML = ''; extra.dataset.k = ''; return; }
      extra.dataset.k = 'nota';
      extra.innerHTML = `<div class="nota-q"><label for="notaTxt"><strong>Minha anotação</strong></label><textarea id="notaTxt" rows="3" maxlength="1500" placeholder="O que você quer lembrar sobre esta questão?">${esc(get().respostas[it.id]?.nota || '')}</textarea><button class="btn peq" id="salvaNota" type="button">Salvar anotação</button></div>`;
      extra.querySelector('#salvaNota').onclick = () => { salvarNota(it.id, extra.querySelector('#notaTxt').value); toast('Anotação salva.', 1500); abaQuestao(); };
    };
    const ver = el.querySelector('#verRes'); const icRes = el.querySelector('#icRes');
    const abrirRes = async () => { if (extra.dataset.k === 'res') { extra.innerHTML = ''; extra.dataset.k = ''; return; } extra.dataset.k = 'res'; extra.innerHTML = await resolucao(it); };
    if (ver) ver.onclick = abrirRes; if (icRes) icRes.onclick = abrirRes;
    if (resolvidaAgora === it.id && extra.dataset.k !== 'res') { /* resolução abre sob demanda */ }
  }

  function resolverAgora(it) {
    if (!marcada) return;
    registrar(it, marcada, Date.now() - inicioQ);
    resolvidaAgora = it.id; abaQuestao();
  }

  // ---------- abas ----------
  function abaIndice() {
    const e = get(); const el = app.querySelector('#corpo');
    el.innerHTML = `<div class="card"><p class="sub">Clique no número para ir à questão. <span class="leg"><i class="c-ok"></i>acerto <i class="c-no"></i>erro <i class="c-br"></i>em branco</span></p>
      <div class="indice-grid">${lista.map((x, i) => { const r = e.respostas[x.id]; const c = r?.n ? (r.ok ? 'c-ok' : 'c-no') : 'c-br'; return `<button type="button" class="num ${c} ${i === pos ? 'atual' : ''}" data-i="${i}" title="${esc(x.id)}">${i + 1}${r?.fav ? '★' : ''}</button>`; }).join('')}</div></div>`;
    el.querySelectorAll('.num').forEach((b) => b.addEventListener('click', () => { pos = +b.dataset.i; aba = 'questoes'; marcada = null; resolvidaAgora = null; inicioQ = Date.now(); desenhar(); }));
  }

  function abaStats() {
    const r = resumo(); const liq = get().ajustes.pontuacao === 'liquida'; const el = app.querySelector('#corpo');
    const nota = liq ? r.acertos - r.erros : r.acertos;
    // por assunto (aula)
    const grupos = new Map();
    for (const x of lista) { const g = grupos.get(x.aula) || []; g.push(x); grupos.set(x.aula, g); }
    const linhas = [...grupos.entries()].map(([aid, qs]) => ({ aid, tit: aulaTit.get(aid) || aid, ...resumoQuestoes(qs) }));
    const ord = linhas.slice().sort((a, b) => b.taxa - a.taxa);
    el.innerHTML = `
      <div class="stats-grid">
        <div class="card"><h3>Questões</h3><ul class="contadores">
          <li><span>Questões</span><strong>${r.total}</strong></li><li><span>Resolvidas</span><strong>${r.resolvidas}</strong></li>
          <li class="ok-t"><span>↳ Acertos</span><strong>${r.acertos}</strong></li><li class="no-t"><span>↳ Erros</span><strong>${r.erros}</strong></li>
          <li><span>Em branco</span><strong>${r.branco}</strong></li><li><span>Favoritas</span><strong>${r.favoritas}</strong></li><li><span>Anotadas</span><strong>${r.anotadas}</strong></li>
          <li><span>Tempo nas questões</span><strong>${fmtTempo(r.tempo)}</strong></li><li><span>Tempo médio</span><strong>${fmtTempo(r.resolvidas ? r.tempo / r.resolvidas : 0)}</strong></li></ul></div>
        <div class="card"><h3>Desempenho</h3>
          <div class="seg"><label><input type="radio" name="pont" value="normal" ${!liq ? 'checked' : ''}> Normal</label><label><input type="radio" name="pont" value="liquida" ${liq ? 'checked' : ''}> Líquida (certas − erradas)</label></div>
          <div class="dois">${donut([{ nome: 'Acertos', v: r.acertos, cor: 'var(--ok)' }, { nome: 'Erros', v: r.erros, cor: 'var(--erro)' }, { nome: 'Em branco', v: r.branco, cor: 'var(--linha)' }], `${r.resolvidas ? pct(r.acertos, r.resolvidas) : 0}%`)}
          <ul class="mini-lista"><li>Pontuação ${liq ? 'líquida' : 'normal'}: <strong>${nota}</strong> de ${r.total}</li><li>Aproveitamento nas resolvidas: <strong>${pct(r.acertos, r.resolvidas)}%</strong></li></ul></div>
          <p class="mini">Nos itens Certo/Errado da Cebraspe, o edital costuma prever que <em>um erro anula um acerto</em>, e o item em branco não pontua nem desconta (assim constava no caderno do STJ 2024). O edital da ANPD ainda não saiu: confira a regra dele.</p></div>
      </div>
      <div class="card"><h3>Desempenho por assunto</h3>
        <div class="seg"><span class="mini">Pontos fortes e fracos entre os assuntos que você já resolveu</span></div>
        <table class="tab-assunto"><thead><tr><th>Assunto</th><th>Resolvidas</th><th>Acertos</th><th>Desempenho</th></tr></thead><tbody>
        ${linhas.map((l) => `<tr><td><a href="#/questoes?aula=${esc(l.aid)}">${esc(l.tit)}</a></td><td>${l.resolvidas}/${l.total}</td><td>${l.acertos}</td><td><div class="barra peq"><i style="width:${pct(l.acertos, l.resolvidas)}%"></i></div> ${l.resolvidas ? pct(l.acertos, l.resolvidas) + '%' : '—'}</td></tr>`).join('')}</tbody></table>
        ${ord.filter((l) => l.resolvidas >= 3).length ? `<p class="mini">Ponto forte: <strong>${esc(ord.filter((l) => l.resolvidas >= 3)[0].tit)}</strong> · Ponto fraco: <strong>${esc(ord.filter((l) => l.resolvidas >= 3).slice(-1)[0].tit)}</strong></p>` : '<p class="mini">Resolva pelo menos 3 questões de um assunto para ver pontos fortes e fracos.</p>'}</div>
      <div class="acoes"><button class="btn sec" id="zerar" type="button">↺ Zerar as resoluções deste caderno</button></div>`;
    el.querySelectorAll('[name=pont]').forEach((r) => r.addEventListener('change', () => { mudar((s) => { s.ajustes.pontuacao = r.value; }); abaStats(); }));
    el.querySelector('#zerar').onclick = () => { if (confirm('Zerar as resoluções, favoritas e anotações das questões deste caderno? Isso não pode ser desfeito.')) { mudar((s) => { for (const x of lista) delete s.respostas[x.id]; }); toast('Resoluções zeradas.'); desenhar(); } };
  }

  function abaGabarito() {
    const e = get(); const el = app.querySelector('#corpo');
    el.innerHTML = `<div class="card"><p class="sub">Gabarito do caderno. Só aparece o das questões que você já resolveu (para não estragar o treino). <label><input type="checkbox" id="mostraTudo"> Mostrar todos</label></p>
      <div class="gab-grid">${lista.map((x, i) => { const r = e.respostas[x.id]; return `<div class="gab ${r?.n ? (r.ok ? 'c-ok' : 'c-no') : ''}"><span class="n">${i + 1}</span><span class="g" data-g="${esc(x.gabarito)}">${r?.n ? esc(x.gabarito) : '·'}</span></div>`; }).join('')}</div></div>`;
    el.querySelector('#mostraTudo').onchange = (ev) => el.querySelectorAll('.g').forEach((g, i) => { g.textContent = ev.target.checked ? g.dataset.g : (get().respostas[lista[i].id]?.n ? g.dataset.g : '·'); });
  }

  function abaConfig() {
    const a = get().ajustes; const el = app.querySelector('#corpo');
    el.innerHTML = `<div class="card"><h3>Configurações do caderno</h3>
      <div class="seg"><strong>Pontuação:</strong> <label><input type="radio" name="p2" value="normal" ${a.pontuacao !== 'liquida' ? 'checked' : ''}> Normal</label> <label><input type="radio" name="p2" value="liquida" ${a.pontuacao === 'liquida' ? 'checked' : ''}> Líquida</label></div>
      <p class="mini">Os ajustes de leitura (tema, tamanho da letra, voz) ficam em <strong>Aa</strong>, no topo.</p>
      <div class="acoes"><button class="btn sec" id="imprimir" type="button">🖨 Imprimir caderno</button></div></div>`;
    el.querySelectorAll('[name=p2]').forEach((r) => r.addEventListener('change', () => mudar((s) => { s.ajustes.pontuacao = r.value; })));
    el.querySelector('#imprimir').onclick = () => window.print();
  }

  // ---------- simulado ----------
  function abrirSimulado() {
    const n = Math.min(lista.length, 20);
    if (!lista.length) return;
    const mais = prompt(`Simulado com quantas questões? (1 a ${lista.length})`, String(n)); if (!mais) return;
    const qtd = Math.min(Math.max(parseInt(mais, 10) || n, 1), lista.length);
    const min = parseInt(prompt('Tempo em minutos? (1 minuto por questão é um bom começo)', String(qtd)), 10) || qtd;
    const ids = lista.slice().sort(() => Math.random() - 0.5).slice(0, qtd).map((x) => x.id);
    simulado = { ids, fim: Date.now() + min * 60000, respostas: {}, i: 0, terminou: false, inicio: Date.now(), min };
    telaSimulado();
  }

  let timerSim = null;
  function telaSimulado() {
    clearInterval(timerSim);
    const S = simulado; const it = porId.get(S.ids[S.i]); const ce = it.tipo !== 'ME';
    const opcoes = ce ? [['C', 'Certo'], ['E', 'Errado']] : (it.alternativas || []).map((t, i) => ['ABCDE'[i], t]);
    app.innerHTML = `<h1>Simulado</h1><div class="sim-barra card"><span id="sim-rel" class="sim-rel">--:--</span><span>Questão ${S.i + 1} de ${S.ids.length}</span><button class="btn sec peq" id="sim-fim" type="button">Entregar</button></div>
      <article class="card questao"><div class="q-enun">${ce ? '<p><strong>Julgue o item a seguir.</strong></p>' : ''}<p>${inline(it.enunciado, { lei: 'l15211' })}</p></div>
      <div class="opcoes ${ce ? 'ce' : 'alt'}">${opcoes.map(([v, t]) => `<button type="button" class="op ${S.respostas[it.id] === v ? 'sel' : ''}" data-v="${v}"><span class="bola">${v}</span><span class="op-txt">${ce ? esc(t) : inline(t, {})}</span></button>`).join('')}</div>
      <div class="q-nav"><button class="btn sec peq" id="sa" ${S.i === 0 ? 'disabled' : ''}>← Anterior</button><button class="btn sec peq" id="sl" type="button">Limpar (em branco)</button><button class="btn peq" id="sp" ${S.i >= S.ids.length - 1 ? 'disabled' : ''}>Próxima →</button></div>
      <p class="mini">Sem feedback até entregar. Itens em branco não pontuam.</p></article>`;
    app.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => { S.respostas[it.id] = b.dataset.v; telaSimulado(); }));
    app.querySelector('#sa').onclick = () => { S.i--; telaSimulado(); }; app.querySelector('#sp').onclick = () => { S.i++; telaSimulado(); };
    app.querySelector('#sl').onclick = () => { delete S.respostas[it.id]; telaSimulado(); };
    app.querySelector('#sim-fim').onclick = () => { if (confirm('Entregar o simulado agora?')) entregarSimulado(); };
    const rel = app.querySelector('#sim-rel');
    const t = () => { const r = Math.max(0, Math.round((S.fim - Date.now()) / 1000)); rel.textContent = `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`; if (r <= 0) { clearInterval(timerSim); entregarSimulado(); } };
    t(); timerSim = setInterval(t, 1000);
  }

  function entregarSimulado() {
    clearInterval(timerSim); const S = simulado; S.terminou = true;
    let c = 0, er = 0, br = 0; const linhas = [];
    for (const id of S.ids) { const it = porId.get(id); const r = S.respostas[id]; if (!r) { br++; linhas.push({ it, r: null }); continue; } const ok = r === it.gabarito; if (ok) c++; else er++; registrar(it, r, 0); linhas.push({ it, r, ok }); }
    const liq = c - er;
    app.innerHTML = `<h1>Resultado do simulado</h1>
      <div class="card"><div class="dois">${donut([{ nome: 'Acertos', v: c, cor: 'var(--ok)' }, { nome: 'Erros', v: er, cor: 'var(--erro)' }, { nome: 'Em branco', v: br, cor: 'var(--linha)' }], `${pct(c, S.ids.length)}%`)}
        <ul class="mini-lista"><li>Acertos: <strong class="ok-t">${c}</strong></li><li>Erros: <strong class="no-t">${er}</strong></li><li>Em branco: <strong>${br}</strong></li><li>Pontuação líquida (certas − erradas): <strong>${liq}</strong></li><li>Tempo usado: ${Math.round((Date.now() - S.inicio) / 60000)} de ${S.min} min</li></ul></div></div>
      <div class="card"><h3>Revisão</h3><ol class="rev-sim">${linhas.map(({ it, r, ok }) => `<li class="${r == null ? 'br' : ok ? 'c-ok' : 'c-no'}"><p>${inline(it.enunciado, {})}</p><p class="mini">Sua resposta: <strong>${r == null ? 'em branco' : esc(r)}</strong> · Gabarito: <strong>${esc(it.gabarito)}</strong></p><p class="mini">${inline(it.comentario || '', {})}</p></li>`).join('')}</ol></div>
      <div class="acoes"><button class="btn" id="voltar" type="button">Voltar ao caderno</button></div>`;
    app.querySelector('#voltar').onclick = () => { simulado = null; montarLista(); desenhar(); };
  }

  // atalhos de teclado
  document.onkeydown = (ev) => {
    if (aba !== 'questoes' || simulado || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || ev.metaKey || ev.ctrlKey || !lista.length) return;
    const it = lista[pos]; const k = ev.key.toLowerCase(); const feita = resolvidaAgora === it.id;
    if (!feita && it.tipo !== 'ME' && (k === 'c' || k === 'e')) { marcada = k.toUpperCase(); abaQuestao(); }
    else if (!feita && it.tipo === 'ME' && 'abcde'.includes(k) && k.length === 1) { marcada = k.toUpperCase(); abaQuestao(); }
    else if (k === 'enter' && marcada && !feita) { ev.preventDefault(); resolverAgora(it); }
    else if (k === 'arrowright' && pos < lista.length - 1) { pos++; marcada = null; resolvidaAgora = null; inicioQ = Date.now(); abaQuestao(); }
    else if (k === 'arrowleft' && pos > 0) { pos--; marcada = null; resolvidaAgora = null; inicioQ = Date.now(); abaQuestao(); }
    else if (k === 'f') { alternarFavorita(it.id); abaQuestao(); }
    else if (k === 'r' && feita) app.querySelector('#verRes')?.click();
  };

  montarLista();
  desenhar();
}
