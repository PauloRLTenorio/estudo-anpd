import * as D from '../dados.js';
import { get } from '../store.js';
import { esc, inline } from '../refs.js';
import { resumoQuestoes } from '../store.js';

export function statusAula(a, e = get()) {
  const l = e.leituras[a.id];
  const total = (a.passos || a.nPassos || 0) + 1;
  const feitos = l ? Object.keys(l.passos || {}).length : 0;
  if (l && l.fim) return { txt: 'Concluída', cls: 'ok', pct: 100 };
  if (feitos) return { txt: `Em andamento · ${feitos}/${total}`, cls: 'meio', pct: Math.round((feitos / total) * 100) };
  return { txt: 'Não iniciada', cls: '', pct: 0 };
}

export async function telaAulas(app) {
  const ix = await D.indice();
  const qs = await D.todasQuestoes();
  const e = get();
  app.innerHTML = `
    <h1>Aulas</h1>
    <p class="sub">Cada aula é dividida em blocos curtos. Leia um bloco, responda o teste rápido e siga. A lei fica a um clique, com o trecho marcado.</p>
    ${ix.modulos.map((m) => {
      const aulas = ix.aulas.filter((a) => a.modulo === m.id).sort((a, b) => a.ordem - b.ordem);
      const mq = qs.filter((q) => q.modulo === m.id);
      const r = resumoQuestoes(mq, e);
      const feitas = aulas.filter((a) => e.leituras[a.id]?.fim).length;
      return `<section class="card modulo">
        <h2>${esc(m.titulo)}</h2>
        <p class="sub">${inline(m.descricao || '', {})}</p>
        <div class="barra" aria-label="Aulas concluídas"><i style="width:${aulas.length ? Math.round((feitas / aulas.length) * 100) : 0}%"></i></div>
        <p class="mini">${feitas} de ${aulas.length} aulas concluídas · ${r.resolvidas}/${r.total} questões resolvidas</p>
        <ol class="lista-aulas">${aulas.map((a) => { const s = statusAula(a, e); return `<li><a href="#/aula/${esc(a.id)}"><span class="aula-tit">${esc(a.titulo)}</span><span class="aula-meta"><span class="tag ${s.cls}">${esc(s.txt)}</span> <span class="tag">${a.tempo} min</span></span></a></li>`; }).join('')}</ol>
        <div class="acoes">
          ${ix.mapas.filter((x) => x.modulo === m.id).map((x) => `<a class="btn sec" href="#/mapa/${esc(x.id)}">🧠 ${esc(x.titulo)}</a>`).join('')}
          <a class="btn sec" href="#/cartoes?modulo=${esc(m.id)}">🗂 Cartões de revisão</a>
          <a class="btn" href="#/questoes?modulo=${esc(m.id)}">✍️ Questões do módulo</a>
        </div>
      </section>`;
    }).join('')}`;
}
