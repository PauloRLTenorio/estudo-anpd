import * as D from '../dados.js';
import { get, hoje, resumoQuestoes, zerarTudo } from '../store.js';
import { esc } from '../refs.js';
import { vencidos } from './cartoes.js';
import { sequencia } from './home.js';
import { toast } from '../ui/ferramentas.js';

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

export async function telaProgresso(app) {
  const [ix, qs, cs] = await Promise.all([D.indice(), D.todasQuestoes(), D.todosCartoes()]);
  const e = get(); const r = resumoQuestoes(qs, e);
  const dias = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = hoje(d); const x = e.dias[k] || { q: 0, c: 0, p: 0, s: 0 }; dias.push({ k, rot: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''), itens: x.q + x.c + x.p, min: Math.round(x.s / 60) }); }
  const maxI = Math.max(5, ...dias.map((d) => d.itens));
  const aulas = ix.aulas.slice().sort((a, b) => a.ordem - b.ordem);
  const porAula = aulas.map((a) => ({ a, ...resumoQuestoes(qs.filter((q) => q.aula === a.id), e), fim: !!e.leituras[a.id]?.fim }));
  const dom = cs.filter((c) => (e.cartoes[c.id]?.box || 0) >= 3).length;
  const { rev } = vencidos(cs, e);
  const totalMin = Object.values(e.dias).reduce((s, d) => s + (d.s || 0), 0) / 60;
  app.innerHTML = `
    <h1>Seu progresso</h1>
    <div class="stats-grid">
      <div class="card nums"><div><strong>${sequencia(e)}</strong><span>dias seguidos</span></div><div><strong>${r.resolvidas}</strong><span>questões resolvidas</span></div><div><strong>${pct(r.acertos, r.resolvidas)}%</strong><span>de aproveitamento</span></div><div><strong>${dom}/${cs.length}</strong><span>cartões bem fixados</span></div><div><strong>${Math.round(totalMin)}</strong><span>min de estudo ativo</span></div><div><strong>${rev.length}</strong><span>cartões para revisar</span></div></div>
      <div class="card"><h3>Últimos 7 dias</h3><div class="semana">${dias.map((d) => `<div class="dia"><div class="col" title="${d.itens} itens · ${d.min} min"><i style="height:${Math.round((d.itens / maxI) * 100)}%"></i></div><b>${d.itens}</b><span>${esc(d.rot)}</span></div>`).join('')}</div><p class="mini">Itens = aulas (blocos) + cartões + questões. Não precisa bater meta todo dia: constância vale mais do que intensidade.</p></div>
    </div>
    <div class="card"><h3>Por aula</h3><table class="tab-assunto"><thead><tr><th>Aula</th><th>Leitura</th><th>Questões</th><th>Acertos</th></tr></thead><tbody>
      ${porAula.map(({ a, total, resolvidas, acertos, fim }) => `<tr><td><a href="#/aula/${esc(a.id)}">${esc(a.titulo)}</a></td><td>${fim ? '✔ concluída' : (e.leituras[a.id] ? 'em andamento' : '—')}</td><td>${resolvidas}/${total}</td><td><div class="barra peq"><i style="width:${pct(acertos, resolvidas)}%"></i></div> ${resolvidas ? pct(acertos, resolvidas) + '%' : '—'}</td></tr>`).join('')}</tbody></table></div>
    <div class="card"><h3>Seus dados</h3><p class="mini">Seu progresso fica salvo na nuvem. Enquanto você estiver logado, há uma cópia neste navegador, apagada ao sair.</p>
      <div class="acoes"><button class="btn sec" id="baixar" type="button">⬇ Baixar cópia (JSON)</button><button class="btn sec" id="zerar" type="button">Zerar tudo</button></div></div>`;
  app.querySelector('#baixar').onclick = () => { const b = new Blob([JSON.stringify(get(), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'estudo-anpd-progresso.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  app.querySelector('#zerar').onclick = () => { if (confirm('Zerar TODO o progresso (aulas, cartões, questões, anotações)? Isso não pode ser desfeito.')) { zerarTudo(); toast('Progresso zerado.'); location.hash = '#/'; } };
}
