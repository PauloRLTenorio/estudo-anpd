// Cartões de revisão com repetição espaçada (caixas de Leitner). Foco em recuperação ativa:
// primeiro tente lembrar a resposta, só depois vire o cartão.
import * as D from '../dados.js';
import { get, mudar, contar } from '../store.js';
import { esc, inline } from '../refs.js';
import { toast } from './../ui/ferramentas.js';

const INTERVALOS_DIAS = [0, 1, 3, 7, 16, 35, 80];
const DIA = 86400000;

export function agendar(c, nota) {
  // nota: 0 errei, 1 difícil, 2 bom, 3 fácil
  let box = c ? c.box : 0;
  if (nota === 0) box = 0; else if (nota === 1) box = Math.max(1, box); else if (nota === 2) box = Math.min(box + 1, 6); else box = Math.min(box + 2, 6);
  const due = nota === 0 ? Date.now() + 10 * 60000 : Date.now() + INTERVALOS_DIAS[box] * DIA;
  return { box, due, n: (c ? c.n : 0) + 1, u: Date.now() };
}

export function vencidos(todos, e = get(), { novosPorDia = 10 } = {}) {
  const agora = Date.now();
  const rev = todos.filter((c) => e.cartoes[c.id] && e.cartoes[c.id].due <= agora);
  const novos = todos.filter((c) => !e.cartoes[c.id]).slice(0, novosPorDia);
  return { rev, novos };
}

export async function telaCartoes(app, _p, q) {
  const todos = (await D.todosCartoes()).filter((c) => (!q.modulo || c.modulo === q.modulo) && (!q.aula || c.aula === q.aula));
  const aulas = (await D.indice()).aulas; const tit = new Map(aulas.map((a) => [a.id, a.titulo]));
  if (!todos.length) { app.innerHTML = '<h1>Cartões</h1><p class="vazio">Ainda não há cartões para este filtro.</p>'; return; }
  const e = get(); const { rev, novos } = vencidos(todos, e);
  const fila = [...rev, ...novos];
  const caixas = [0, 0, 0, 0, 0, 0, 0]; todos.forEach((c) => { const s = e.cartoes[c.id]; if (s) caixas[s.box]++; });

  if (!fila.length) {
    const prox = todos.map((c) => e.cartoes[c.id]?.due).filter(Boolean).sort((a, b) => a - b)[0];
    app.innerHTML = `<h1>Cartões</h1><div class="card centro"><div class="grande-emoji">🎉</div><h2>Tudo em dia por hoje!</h2>
      <p>Você revisou os cartões que estavam vencidos${prox ? `. O próximo vence em ${new Date(prox).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}.</p>
      <div class="acoes"><button class="btn sec" id="extra" type="button">Estudar mais 10 cartões mesmo assim</button><a class="btn" href="#/questoes">Treinar questões</a></div></div>
      ${painelCaixas(caixas, todos.length)}`;
    app.querySelector('#extra').onclick = () => sessao(todos.slice().sort((a, b) => (e.cartoes[a.id]?.due || 0) - (e.cartoes[b.id]?.due || 0)).slice(0, 10));
    return;
  }
  app.innerHTML = `<h1>Cartões de revisão</h1>
    <p class="sub">Revisão espaçada: o que você acerta volta cada vez mais tarde; o que erra volta logo. Tente <strong>responder de cabeça</strong> antes de virar.</p>
    <div class="card"><div class="placar"><span>🔁 A revisar: <strong>${rev.length}</strong></span><span>🆕 Novos hoje: <strong>${novos.length}</strong></span><span>📚 Total: ${todos.length}</span></div>
    <div class="acoes grande"><button class="btn" id="comecar" type="button">Começar revisão (${fila.length})</button></div></div>
    ${painelCaixas(caixas, todos.length)}`;
  app.querySelector('#comecar').onclick = () => sessao(fila);

  function painelCaixas(cx, total) {
    const nomes = ['Novo/errei', '1 dia', '3 dias', '7 dias', '16 dias', '35 dias', '80 dias'];
    return `<div class="card"><h3>Seus cartões por caixa</h3><div class="caixas">${cx.map((n, i) => `<div class="caixa-col"><div class="barra-v"><i style="height:${total ? Math.round((n / total) * 100) : 0}%"></i></div><strong>${n}</strong><span>${nomes[i]}</span></div>`).join('')}</div><p class="mini">${total - cx.reduce((a, b) => a + b, 0)} cartões ainda não vistos.</p></div>`;
  }

  function sessao(lista) {
    let i = 0, virou = false, certos = 0; const refazer = [];
    function desenha() {
      if (i >= lista.length) {
        if (refazer.length) { lista = refazer.splice(0); i = 0; toast(`Mais uma passada nos ${lista.length} que você errou.`, 2500); return desenha(); }
        app.innerHTML = `<div class="card centro"><div class="grande-emoji">✅</div><h2>Sessão concluída</h2><p>${certos} lembrados de ${lista.length}. Ótimo ritmo: pouco e sempre vale mais do que muito de uma vez.</p><div class="acoes"><a class="btn" href="#/">Voltar ao início</a><a class="btn sec" href="#/questoes">Treinar questões</a></div></div>`; return;
      }
      const c = lista[i];
      app.innerHTML = `<p class="sub"><a href="#/cartoes">← Cartões</a> · ${i + 1} de ${lista.length}</p>
        <div class="barra" aria-hidden="true"><i style="width:${Math.round((i / lista.length) * 100)}%"></i></div>
        <article class="cartao ${virou ? 'virado' : ''}" aria-live="polite">
          <div class="cartao-assunto">${esc(tit.get(c.aula) || '')}</div>
          <div class="cartao-frente"><p>${inline(c.frente, { lei: c.lei })}</p></div>
          ${virou ? `<div class="cartao-verso"><p>${inline(c.verso, { lei: c.lei })}</p>${c.fonte ? `<p class="sub">Fonte: ${inline(c.fonte, { lei: c.lei })}</p>` : ''}</div>` : ''}
        </article>
        ${virou ? `<p class="mini centro-t">Como foi lembrar?</p><div class="notas"><button class="nota n0" data-n="0">Errei<small>de novo já</small></button><button class="nota n1" data-n="1">Difícil<small>1 dia</small></button><button class="nota n2" data-n="2">Bom<small>mais espaço</small></button><button class="nota n3" data-n="3">Fácil<small>bem longe</small></button></div>`
        : '<div class="acoes grande"><button class="btn" id="virar" type="button">Mostrar a resposta</button></div><p class="mini centro-t">Dica: diga a resposta em voz alta antes de virar. <kbd>Espaço</kbd> vira.</p>'}`;
      app.querySelector('#virar')?.addEventListener('click', () => { virou = true; desenha(); });
      app.querySelectorAll('.nota').forEach((b) => b.addEventListener('click', () => {
        const n = +b.dataset.n;
        mudar((s) => { s.cartoes[c.id] = agendar(s.cartoes[c.id], n); }, { silencioso: true }); contar('c');
        if (n === 0) refazer.push(c); else certos++;
        i++; virou = false; desenha();
      }));
    }
    document.onkeydown = (ev) => {
      if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
      if (ev.key === ' ' && !virou) { ev.preventDefault(); virou = true; desenha(); }
      else if (virou && '0123'.includes(ev.key)) app.querySelector(`.nota.n${ev.key}`)?.click();
      else if (virou && ev.key >= '1' && ev.key <= '4') app.querySelector(`.nota.n${+ev.key - 1}`)?.click();
    };
    desenha();
  }
}
