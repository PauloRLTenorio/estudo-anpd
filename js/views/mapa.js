// Mapa mental interativo. "Modo recordação": os filhos ficam escondidos e você tenta lembrar antes de abrir (recuperação ativa).
import * as D from '../dados.js';
import { esc, inline } from '../refs.js';

function no(n, nivel, ctx) {
  const filhos = n.filhos || [];
  const cls = nivel === 0 ? 'raiz' : nivel === 1 ? 'n1' : '';
  return `<li class="${cls}"><span class="no${filhos.length ? ' tem' : ''}" ${filhos.length ? 'role="button" tabindex="0" aria-expanded="true"' : ''}>${inline(n.t, ctx)}</span>${n.nota ? `<span class="nota-no">${inline(n.nota, ctx)}</span>` : ''}${filhos.length ? `<ul>${filhos.map((f) => no(f, nivel + 1, ctx)).join('')}</ul>` : ''}</li>`;
}

export async function telaMapa(app, [id]) {
  const m = await D.mapa(id).catch(() => null);
  if (!m) { app.innerHTML = '<p class="vazio">Mapa não encontrado. <a href="#/aulas">Ver aulas</a></p>'; return; }
  const ctx = { lei: m.lei || 'l15211' };
  app.innerHTML = `
    <p class="sub"><a href="#/aulas">← Aulas</a>${m.aula ? ` · <a href="#/aula/${esc(m.aula)}">ver a aula</a>` : ''}</p>
    <h1>${esc(m.titulo)}</h1>
    <p class="sub">Use o mapa <strong>depois</strong> de estudar: ele serve para fixar, não para aprender do zero. Toque em um tópico para abrir ou fechar.</p>
    <div class="acoes"><button class="btn sec peq" id="abrir" type="button">Abrir tudo</button><button class="btn sec peq" id="fechar" type="button">Fechar tudo</button><button class="btn peq" id="recordar" type="button">🧠 Modo recordação</button></div>
    <p class="mini" id="dicaRec" hidden>Modo recordação ligado: tente dizer o que vem dentro de cada tópico <em>antes</em> de tocar nele.</p>
    <div class="mapa"><ul class="mm">${no(m.raiz, 0, ctx)}</ul></div>
    ${(m.fontes || []).length ? `<div class="fontes"><strong>Fontes</strong><ul>${m.fontes.map((f) => `<li>${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.rotulo)} ↗</a>` : esc(f.rotulo)}</li>`).join('')}</ul></div>` : ''}`;
  const alternar = (el) => { const li = el.closest('li'); li.classList.toggle('fechado'); el.setAttribute('aria-expanded', String(!li.classList.contains('fechado'))); };
  app.querySelectorAll('.no.tem').forEach((el) => {
    el.addEventListener('click', () => alternar(el));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar(el); } });
  });
  const todos = () => app.querySelectorAll('.mm li');
  app.querySelector('#abrir').onclick = () => todos().forEach((li) => li.classList.remove('fechado'));
  app.querySelector('#fechar').onclick = () => todos().forEach((li) => { if (!li.classList.contains('raiz') && li.querySelector(':scope > ul')) li.classList.add('fechado'); });
  app.querySelector('#recordar').onclick = () => {
    const ligar = !app.querySelector('.mapa').classList.contains('recordacao');
    app.querySelector('.mapa').classList.toggle('recordacao', ligar); app.querySelector('#dicaRec').hidden = !ligar;
    todos().forEach((li) => { if (ligar) { if (!li.classList.contains('raiz') && li.querySelector(':scope > ul')) li.classList.add('fechado'); } else li.classList.remove('fechado'); });
    app.querySelector('#recordar').textContent = ligar ? '👁 Desligar modo recordação' : '🧠 Modo recordação';
  };
}
