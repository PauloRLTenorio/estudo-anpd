import * as D from '../dados.js';
import { get, hoje, resumoQuestoes } from '../store.js';
import { esc } from '../refs.js';
import { vencidos } from './cartoes.js';
import { statusAula } from './aulas.js';
import { conta, liberado } from '../conta.js';
import { telaInicioVisitante } from './restrito.js';

export function sequencia(e = get()) {
  let n = 0; const d = new Date();
  const ativo = (dt) => { const x = e.dias[hoje(dt)]; return x && (x.q || x.c || x.p || x.s > 120); };
  if (!ativo(d)) d.setDate(d.getDate() - 1); // hoje ainda pode contar
  while (ativo(d)) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

function anel(valor, meta) {
  const p = Math.min(1, meta ? valor / meta : 0); const r = 26; const c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 64 64" class="anel" role="img" aria-label="${valor} de ${meta} itens hoje"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--linha)" stroke-width="8"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${p * c} ${c}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">${valor}</text></svg>`;
}

export async function telaHoje(app) {
  if (!liberado()) return telaInicioVisitante(app);
  const [ix, qs, cs] = await Promise.all([D.indice(), D.todasQuestoes(), D.todosCartoes()]);
  const e = get(); const d = e.dias[hoje()] || { q: 0, c: 0, p: 0, s: 0 };
  const feitosHoje = d.q + d.c + d.p; const meta = e.ajustes.meta || 20;
  const { rev, novos } = vencidos(cs, e);
  const erradas = qs.filter((q) => e.respostas[q.id]?.n && !e.respostas[q.id].ok);
  const aulas = ix.aulas.slice().sort((a, b) => a.ordem - b.ordem);
  const proxima = aulas.find((a) => !e.leituras[a.id]?.fim) || aulas[0];
  const pos = e.posicao;
  const r = resumoQuestoes(qs, e);
  const c = conta();
  const hora = new Date().getHours(); const saud = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  const seq = sequencia(e);

  app.innerHTML = `
    <section class="hero card">
      <div class="hero-txt">
        <p class="mini">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>${saud}! Um passo de cada vez.</h1>
        <p class="sub">Você está se preparando para proteger os dados pessoais do país. Hoje, o suficiente é: <strong>um bloco de aula</strong>, <strong>uma revisão</strong> e <strong>algumas questões</strong>.</p>
        <div class="acoes grande">
          ${pos ? `<a class="btn grande" href="${esc(pos.rota)}">▶ Continuar: ${esc(pos.rotulo)}</a>` : `<a class="btn grande" href="#/aula/${esc(proxima.id)}/0">▶ Começar a primeira aula</a>`}
        </div>
      </div>
      <div class="hero-anel">${anel(feitosHoje, meta)}<p class="mini">Meta de hoje: ${meta} itens<br>${seq ? `🔥 ${seq} dia${seq > 1 ? 's' : ''} seguido${seq > 1 ? 's' : ''}` : 'Comece sua sequência hoje'}</p></div>
    </section>
    <div class="grade">
      <a class="card atalho" href="#/cartoes"><div class="atalho-ico">🗂</div><div><strong>Revisão do dia</strong><span>${rev.length} para revisar · ${novos.length} novos</span></div></a>
      <a class="card atalho" href="#/aula/${esc(proxima.id)}"><div class="atalho-ico">📖</div><div><strong>${e.leituras[proxima.id] ? 'Continuar aula' : 'Próxima aula'}</strong><span>${esc(proxima.titulo)} · ${statusAula(proxima, e).txt}</span></div></a>
      <a class="card atalho" href="#/questoes?status=${erradas.length ? 'erradas' : 'novas'}"><div class="atalho-ico">✍️</div><div><strong>${erradas.length ? 'Refazer o que errei' : 'Treinar questões'}</strong><span>${erradas.length ? `${erradas.length} para refazer` : `${r.total - r.resolvidas} ainda não respondidas`}</span></div></a>
      <a class="card atalho" href="#/leis"><div class="atalho-ico">⚖️</div><div><strong>Leis e decretos</strong><span>Texto oficial, com busca</span></div></a>
    </div>
    ${c.modo === 'anonimo' ? `<aside class="card aviso-conta"><strong>Seu progresso fica salvo neste navegador.</strong> Para guardar também na nuvem e abrir em outro aparelho, use <em>Entrar</em> no topo. O salvamento na nuvem exige permissão do dono do site: se a sua conta não tiver, o site mostra o WhatsApp para pedir.</aside>` : ''}
    ${c.modo === 'dono' ? `<aside class="card aviso-conta ok">☁️ Progresso sincronizado com a nuvem${c.erro ? ` <span class="no-t">(erro: ${esc(c.erro)})</span>` : ''}.</aside>` : ''}
    <section class="card"><h2>Como estudar aqui (sem se sobrecarregar)</h2>
      <ol class="como">
        <li><strong>Leia um bloco</strong> da aula (3–5 min) e responda o <em>teste rápido</em>. Errar faz parte: é assim que a memória se firma.</li>
        <li><strong>Abra a lei</strong> no chip azul (ex.: <span class="ref falso">art. 9º, § 1º</span>) sempre que quiser ver o texto oficial com o trecho marcado.</li>
        <li><strong>Revise os cartões</strong> todo dia: poucos minutos, mas é o que faz lembrar na prova.</li>
        <li><strong>Treine questões</strong> no formato Certo/Errado usado pela Cebraspe, de preferência depois de revisar a aula.</li>
        <li>Use o cronômetro <strong>⏱</strong> (25 min de foco, 5 de pausa) e o botão <strong>Aa</strong> para ajustar a leitura.</li>
      </ol></section>`;
}
