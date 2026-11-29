// Estudo ANPD — casca do site: rotas, ajustes de leitura, conta e avisos.
import { get, mudar, inscrever } from './store.js';
import { iniciarLeis } from './dados.js';
import { esc, parseHashRota } from './util.js';
import { iniciarGaveta } from './ui/gaveta.js';
import { iniciarPomodoro, iniciarTempoAtivo, pararVoz, toast } from './ui/ferramentas.js';
import { iniciarConta, entrar, sair, conta, aoMudarConta, liberado } from './conta.js';
import { telaRestrita } from './views/restrito.js';
import { telaHoje } from './views/home.js';
import { telaAulas } from './views/aulas.js';
import { telaAula } from './views/aula.js';
import { telaMapa } from './views/mapa.js';
import { telaCartoes } from './views/cartoes.js';
import { telaQuestoes } from './views/quiz.js';
import { telaLeis } from './views/leis.js';
import { telaProgresso } from './views/progresso.js';

const app = document.getElementById('conteudo');
const RESTRITAS = new Set(['questoes', 'cartoes', 'progresso']);
const ROTAS = { '': telaHoje, aulas: telaAulas, aula: telaAula, mapa: telaMapa, cartoes: telaCartoes, questoes: telaQuestoes, lei: telaLeis, leis: telaLeis, progresso: telaProgresso };

function aplicarAjustes() {
  const a = get().ajustes; const h = document.documentElement;
  h.dataset.tema = a.tema; h.dataset.fonte = a.fonte; h.dataset.espaco = a.espaco; h.style.fontSize = `${a.tam}%`;
  if (a.reduzir) h.dataset.reduzir = '1'; else delete h.dataset.reduzir;
}

async function rotear() {
  const { partes, q } = parseHashRota();
  const rota = partes[0] || '';
  document.onkeydown = null; pararVoz();
  document.querySelectorAll('.menu a').forEach((a) => a.classList.toggle('ativo', a.dataset.rota === (rota || 'hoje') || (rota === 'lei' && a.dataset.rota === 'leis') || (rota === 'mapa' && a.dataset.rota === 'aulas') || (rota === 'aula' && a.dataset.rota === 'aulas')));
  app.innerHTML = '<p class="carregando">Carregando…</p>';
  try { if (RESTRITAS.has(rota) && !liberado()) telaRestrita(app, rota); else await (ROTAS[rota] || telaHoje)(app, partes.slice(1), q); }
  catch (e) { console.error(e); app.innerHTML = `<p class="erro">Algo deu errado ao abrir esta página (${esc(e.message || 'erro')}). <a href="#/">Voltar ao início</a></p>`; }
  window.scrollTo(0, 0); app.focus({ preventScroll: true });
}

// ---------- modal ----------
function abrirModal(html) {
  const m = document.getElementById('modal'), f = document.getElementById('modalFundo');
  m.innerHTML = `<button class="fechar" type="button" aria-label="Fechar">✕</button>${html}`; m.hidden = false; f.hidden = false;
  const fechar = () => { m.hidden = true; f.hidden = true; };
  m.querySelector('.fechar').onclick = fechar; f.onclick = fechar;
  document.addEventListener('keydown', function esc_(ev) { if (ev.key === 'Escape') { fechar(); document.removeEventListener('keydown', esc_); } });
  m.querySelector('button, a, input, select')?.focus({ preventScroll: true });
  return fechar;
}

const aj = (fn) => mudar(fn, { ajuste: true });
function ajustes() {
  const a = get().ajustes;
  const opc = (nome, v, t) => `<label class="seg-op"><input type="radio" name="${nome}" value="${v}" ${String(a[nome]) === String(v) ? 'checked' : ''}><span>${t}</span></label>`;
  const fechar = abrirModal(`<h2>Ajustes de leitura</h2>
    <p class="mini">Ajuste até ficar confortável. As mudanças valem na hora.</p>
    <fieldset><legend>Tema</legend><div class="seg">${opc('tema', 'auto', 'Automático')}${opc('tema', 'claro', 'Claro')}${opc('tema', 'escuro', 'Escuro')}${opc('tema', 'sepia', 'Sépia')}</div></fieldset>
    <fieldset><legend>Tamanho do texto: <output id="tamOut">${a.tam}%</output></legend><input type="range" id="tam" min="85" max="150" step="5" value="${a.tam}" aria-label="Tamanho do texto"></fieldset>
    <fieldset><legend>Fonte</legend><div class="seg">${opc('fonte', 'sistema', 'Padrão')}${opc('fonte', 'serifada', 'Serifada')}${opc('fonte', 'legivel', 'Bem legível')}</div></fieldset>
    <fieldset><legend>Espaçamento entre linhas</legend><div class="seg">${opc('espaco', 'normal', 'Normal')}${opc('espaco', 'amplo', 'Amplo')}</div></fieldset>
    <fieldset><legend>Aulas</legend><div class="seg">${opc('passo', 'true', 'Bloco a bloco')}${opc('passo', 'false', 'Aula inteira')}</div></fieldset>
    <fieldset><legend>Meta diária: <output id="metaOut">${a.meta}</output> itens</legend><input type="range" id="meta" min="5" max="80" step="5" value="${a.meta}" aria-label="Meta diária de itens"></fieldset>
    <fieldset><legend>Velocidade da voz (“Ouvir”): <output id="velOut">${a.ouvirVel}×</output></legend><input type="range" id="vel" min="0.7" max="1.5" step="0.1" value="${a.ouvirVel}" aria-label="Velocidade da voz"></fieldset>
    <label class="chk"><input type="checkbox" id="reduzir" ${a.reduzir ? 'checked' : ''}> Reduzir animações</label>
    <div class="acoes"><button class="btn" id="ok" type="button">Pronto</button></div>`);
  const m = document.getElementById('modal');
  m.querySelectorAll('input[type=radio]').forEach((r) => r.addEventListener('change', () => { aj((s) => { s.ajustes[r.name] = r.name === 'passo' ? r.value === 'true' : r.value; }); aplicarAjustes(); }));
  m.querySelector('#tam').oninput = (ev) => { m.querySelector('#tamOut').textContent = ev.target.value + '%'; aj((s) => { s.ajustes.tam = +ev.target.value; }); aplicarAjustes(); };
  m.querySelector('#meta').oninput = (ev) => { m.querySelector('#metaOut').textContent = ev.target.value; aj((s) => { s.ajustes.meta = +ev.target.value; }); };
  m.querySelector('#vel').oninput = (ev) => { m.querySelector('#velOut').textContent = ev.target.value + '×'; aj((s) => { s.ajustes.ouvirVel = +ev.target.value; }); };
  m.querySelector('#reduzir').onchange = (ev) => { aj((s) => { s.ajustes.reduzir = ev.target.checked; }); aplicarAjustes(); };
  m.querySelector('#ok').onclick = fechar;
}

// ---------- conta ----------
function pintarConta() {
  const c = conta(); const b = document.getElementById('btnConta');
  document.querySelectorAll('.menu a').forEach((a) => a.classList.toggle('bloq', RESTRITAS.has(a.dataset.rota) && !liberado()));
  if (c.modo === 'dono') { b.textContent = '☁ ' + (c.nome || 'Conta').split(' ')[0]; b.title = 'Progresso salvo na nuvem. Clique para sair.'; b.dataset.modo = 'dono'; }
  else { b.textContent = 'Entrar'; b.title = 'Entrar com o Google para salvar o progresso na nuvem'; b.dataset.modo = 'anonimo'; }
}
document.getElementById('btnConta').addEventListener('click', async () => {
  const c = conta();
  if (c.modo === 'dono') { if (confirm('Sair da conta? Seu progresso continua salvo neste navegador.')) { await sair(); toast('Você saiu.'); } return; }
  abrirModal(`<h2>Entrar com o Google</h2><p>Questões, cartões, testes rápidos e progresso são <strong>de uso pessoal do dono do site</strong>. Nada do seu progresso é guardado neste navegador.</p>
    <p>Se o dono já liberou o seu e-mail, entre com essa conta. Se ainda não, entre assim mesmo: o site mostra como pedir acesso pelo WhatsApp.</p>
    <div class="acoes"><button class="btn-google" id="go" type="button">Entrar com o Google</button></div>`);
  document.getElementById('go').onclick = async () => {
    document.getElementById('go').textContent = 'Abrindo o Google…';
    try { await entrar(); if (conta().modo === 'dono') { document.getElementById('modal').hidden = true; document.getElementById('modalFundo').hidden = true; toast('Conectado! Progresso sincronizado.'); } }
    catch (e) { const cancelou = e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request'); document.getElementById('go').textContent = 'Entrar com o Google'; if (!cancelou) toast('Não foi possível entrar agora. Se estiver no navegador de um aplicativo (Instagram, WhatsApp), abra no Chrome ou no Safari.', 6000); }
  };
});
document.addEventListener('estudo:negado', (ev) => {
  const { zap, exibir, email } = ev.detail;
  abrirModal(`<h2>Quase lá: falta permissão</h2>
    <p>A conta${email ? ` <strong>${esc(email)}</strong>` : ''} entrou, mas <strong>não tem permissão para usar questões, cartões e progresso</strong>. Este é um site de uso pessoal e nada do seu progresso é guardado neste navegador.</p>
    <p>As aulas, os mapas mentais e as leis continuam abertos para leitura. Para pedir permissão, <strong>fale com o responsável pelo WhatsApp</strong>:</p>
    <div class="acoes"><a class="btn" href="${esc(zap)}" target="_blank" rel="noopener noreferrer">💬 WhatsApp ${esc(exibir)}</a></div>
    <p class="mini">Esta tentativa de acesso foi registrada (nome e e-mail da conta).</p>`);
});
let modoAnterior = conta().modo;
aoMudarConta(() => { pintarConta(); if (conta().modo !== modoAnterior) { const antes = modoAnterior; modoAnterior = conta().modo; if (conta().modo === 'dono' || antes === 'dono') rotear(); } });

// ---------- início ----------
document.getElementById('btnAjustes').addEventListener('click', ajustes);
window.addEventListener('hashchange', rotear);
aplicarAjustes(); pintarConta();
iniciarGaveta(); iniciarPomodoro(); iniciarTempoAtivo();
iniciarLeis().then(() => iniciarConta()).catch(() => {}).then(() => { pintarConta(); rotear(); });
inscrever(aplicarAjustes);
