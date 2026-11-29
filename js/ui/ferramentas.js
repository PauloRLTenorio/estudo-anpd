// Ferramentas de apoio ao foco: avisos (toast), leitura em voz alta, cronômetro de foco e pausa, tempo ativo de estudo.
import { contar, get } from '../store.js';

export function toast(msg, ms = 3200) {
  const c = document.getElementById('toasts'); if (!c) return;
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; c.appendChild(t);
  setTimeout(() => t.classList.add('sai'), ms - 300); setTimeout(() => t.remove(), ms);
}

// ---------- ouvir (Web Speech API; usa a voz pt-BR do navegador) ----------
let falando = false;
export const ouvirDisponivel = () => 'speechSynthesis' in window;
export function pararVoz() { if (ouvirDisponivel()) window.speechSynthesis.cancel(); falando = false; document.dispatchEvent(new CustomEvent('estudo:voz', { detail: false })); }
export function lerEmVoz(texto) {
  if (!ouvirDisponivel()) { toast('Seu navegador não tem leitura em voz alta.'); return; }
  if (falando) { pararVoz(); return; }
  const limpo = String(texto).replace(/\s+/g, ' ').trim(); if (!limpo) return;
  const partes = limpo.match(/[^.!?;:]+[.!?;:]?\s*/g) || [limpo];
  const vozes = window.speechSynthesis.getVoices();
  const voz = vozes.find((v) => /pt[-_]BR/i.test(v.lang)) || vozes.find((v) => /^pt/i.test(v.lang));
  falando = true; document.dispatchEvent(new CustomEvent('estudo:voz', { detail: true }));
  partes.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p); u.lang = 'pt-BR'; if (voz) u.voice = voz; u.rate = get().ajustes.ouvirVel || 1;
    if (i === partes.length - 1) u.onend = () => pararVoz();
    window.speechSynthesis.speak(u);
  });
}

// ---------- cronômetro de foco (25) e pausa (5) ----------
const POMO = { modo: 'parado', fim: 0, rest: 25 * 60 };
let tick = null;
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function bip() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(); const g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 660; g.gain.value = 0.05; o.start(); setTimeout(() => { o.stop(); a.close(); }, 350); } catch (e) { /* sem áudio */ } }
function pintar() {
  const b = document.getElementById('pomo'); if (!b) return;
  const restante = POMO.modo === 'parado' ? POMO.rest : Math.max(0, Math.round((POMO.fim - Date.now()) / 1000));
  b.textContent = (POMO.modo === 'pausa' ? '☕ ' : '⏱ ') + fmt(restante);
  b.dataset.modo = POMO.modo;
  b.title = POMO.modo === 'parado' ? 'Iniciar 25 minutos de foco' : 'Clique para pausar/parar';
}
function andar() {
  if (POMO.modo === 'foco' || POMO.modo === 'pausa') {
    if (Date.now() >= POMO.fim) {
      bip();
      if (POMO.modo === 'foco') { POMO.modo = 'pausa'; POMO.fim = Date.now() + 5 * 60 * 1000; toast('Foco concluído! Pausa de 5 minutos: levante, beba água, respire.', 6000); }
      else { POMO.modo = 'parado'; POMO.rest = 25 * 60; toast('Pausa terminada. Pronto para mais um bloco?', 5000); clearInterval(tick); tick = null; }
    }
  }
  pintar();
}
export function iniciarPomodoro() {
  const b = document.getElementById('pomo'); if (!b) return;
  b.addEventListener('click', () => {
    if (POMO.modo === 'parado') { POMO.modo = 'foco'; POMO.fim = Date.now() + POMO.rest * 1000; tick = setInterval(andar, 500); toast('Foco por 25 minutos. Uma coisa de cada vez.'); }
    else { POMO.rest = POMO.modo === 'foco' ? Math.max(60, Math.round((POMO.fim - Date.now()) / 1000)) : 25 * 60; POMO.modo = 'parado'; clearInterval(tick); tick = null; }
    pintar();
  });
  pintar();
}

// ---------- tempo ativo de estudo (só conta com a aba visível e atividade recente) ----------
let ultimaAtividade = Date.now();
export function iniciarTempoAtivo() {
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => window.addEventListener(ev, () => { ultimaAtividade = Date.now(); }, { passive: true }));
  setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - ultimaAtividade < 60000) contar('s', 15); }, 15000);
}
