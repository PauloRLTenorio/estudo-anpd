// Telas para quem não tem permissão: explicam o que é restrito e como pedir acesso (WhatsApp do dono).
import { CONFIG } from '../config.js';
import { linkWhatsApp, conta } from '../conta.js';
import { esc } from '../refs.js';

const NOMES = { questoes: 'Questões', cartoes: 'Cartões de revisão', progresso: 'Progresso' };

export function blocoAcesso() {
  return `<div class="acoes grande">
      <a class="btn" href="${esc(linkWhatsApp())}" target="_blank" rel="noopener noreferrer">💬 Pedir acesso pelo WhatsApp ${esc(CONFIG.whatsappExibir)}</a>
      <button class="btn sec" type="button" data-abrir-entrar>Já tenho permissão: entrar com o Google</button>
    </div>`;
}

export function ligarAcesso(raiz) {
  raiz.querySelectorAll('[data-abrir-entrar]').forEach((b) => b.addEventListener('click', () => document.getElementById('btnConta').click()));
}

export function telaRestrita(app, rota) {
  const verificando = conta().modo === 'verificando';
  app.innerHTML = `
    <section class="card centro restrito">
      <div class="grande-emoji" aria-hidden="true">🔒</div>
      <h1>${esc(NOMES[rota] || 'Área restrita')}: acesso restrito</h1>
      ${verificando ? '<p>Verificando a sua conta…</p>' : `
      <p>As <strong>questões, os cartões de revisão, os testes rápidos e o acompanhamento do progresso</strong> são de uso pessoal do dono do site.
         O progresso <strong>não é guardado neste navegador</strong>: só é salvo para quem tem permissão e entrou com o Google.</p>
      <p>As <strong>aulas, os mapas mentais e as leis</strong> continuam abertos para leitura.</p>
      <p>Para liberar o seu acesso, <strong>fale com o dono pelo WhatsApp</strong>. Depois de autorizado, entre com a conta Google informada.</p>
      ${blocoAcesso()}`}
      <p><a href="#/aulas">← Ver as aulas</a></p>
    </section>`;
  ligarAcesso(app);
}

export function telaInicioVisitante(app) {
  app.innerHTML = `
    <section class="hero card">
      <div class="hero-txt">
        <h1>Estudo ANPD</h1>
        <p class="sub">Aulas didáticas sobre proteção de dados e regulação, com a lei sempre à mão: cada artigo citado abre o texto oficial com o trecho marcado.</p>
        <div class="acoes grande"><a class="btn grande" href="#/aulas">📖 Ver as aulas</a><a class="btn sec grande" href="#/leis">⚖️ Ver as leis</a></div>
      </div>
    </section>
    <section class="card aviso-conta">
      <h2>🔒 Recursos de uso pessoal</h2>
      <p>Questões, cartões de revisão, testes rápidos e acompanhamento de progresso são restritos ao dono do site. <strong>Nada do seu progresso é guardado neste navegador.</strong> Para usar esses recursos, é preciso permissão: fale com o dono pelo WhatsApp e depois entre com o Google.</p>
      ${blocoAcesso()}
    </section>
    <div class="grade">
      <a class="card atalho" href="#/aulas"><div class="atalho-ico">📖</div><div><strong>Aulas</strong><span>Abertas para leitura</span></div></a>
      <a class="card atalho" href="#/leis"><div class="atalho-ico">⚖️</div><div><strong>Leis e decretos</strong><span>Texto oficial, com busca</span></div></a>
      <div class="card atalho bloq"><div class="atalho-ico">🔒</div><div><strong>Questões e cartões</strong><span>Restritos</span></div></div>
    </div>`;
  ligarAcesso(app);
}
