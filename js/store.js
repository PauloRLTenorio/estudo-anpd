// Estado do estudo.
// Só quem tem permissão (o dono, logado) salva progresso: na nuvem e numa cópia local enquanto estiver logado.
// Para qualquer outra pessoa NADA de progresso é guardado. Só as preferências de leitura (tema, tamanho da letra…) ficam no navegador.
const KEY = 'estudo-anpd:v1';           // progresso (somente se o dono estiver logado)
const KEY_AJ = 'estudo-anpd:ajustes';   // preferências de leitura (qualquer visitante)
export const FLAG_CONTA = 'estudo-anpd:conta';

const AJUSTES = () => ({ tema: 'auto', tam: 100, fonte: 'sistema', espaco: 'normal', passo: true, ouvirVel: 1, pontuacao: 'liquida', meta: 20, reduzir: false });
const PADRAO = () => ({
  v: 1, u: 0,
  ajustes: AJUSTES(),
  leituras: {},   // aulaId -> { passos: {n:true}, fim: ts, ultimo: n }
  respostas: {},  // qid -> { n, acertos, ok, r, t, ms, fav, nota, u, hist: [{t,r,ok,ms}] }
  cartoes: {},    // id -> { box, due, n, u }
  dias: {},       // YYYY-MM-DD -> { q, c, p, s }
  posicao: null,  // onde parou { rota, rotulo, t }
});

let podeSalvar = false;
let estado = carregar();
const ouvintes = new Set();
let gancho = null; // sincronização com a nuvem

function carregar() {
  const e = PADRAO();
  try {
    const aj = JSON.parse(localStorage.getItem(KEY_AJ) || 'null');
    if (aj) e.ajustes = { ...e.ajustes, ...aj };
    else { const velho = JSON.parse(localStorage.getItem(KEY) || 'null'); if (velho && velho.ajustes) e.ajustes = { ...e.ajustes, ...velho.ajustes }; }
    if (localStorage.getItem(FLAG_CONTA)) { // progresso só é lido se este navegador tem uma conta autorizada em uso
      const bruto = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (bruto && bruto.v === 1) return { ...e, ...bruto, ajustes: e.ajustes };
    }
  } catch (err) { /* armazenamento corrompido ou bloqueado: começa limpo */ }
  return e;
}

function salvarLocal() {
  try {
    localStorage.setItem(KEY_AJ, JSON.stringify(estado.ajustes));
    if (podeSalvar) localStorage.setItem(KEY, JSON.stringify(estado));
  } catch (err) { /* cheio ou bloqueado */ }
}

export const get = () => estado;
export const inscrever = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
export const definirGancho = (fn) => { gancho = fn; };
export const salvaProgresso = () => podeSalvar;

export function permitirSalvar(v) { podeSalvar = !!v; }

// apaga o progresso deste navegador (ao sair da conta); mantém só as preferências de leitura
export function limparProgresso() {
  const aj = estado.ajustes;
  estado = PADRAO(); estado.ajustes = aj;
  try { localStorage.removeItem(KEY); } catch (err) { /* ok */ }
  ouvintes.forEach((o) => o(estado));
}

// mudar(fn): altera o estado. Sem permissão, só mudanças de preferência ({ ajuste: true }) são aceitas.
export function mudar(fn, { silencioso = false, ajuste = false } = {}) {
  if (!podeSalvar && !ajuste) return;
  fn(estado);
  estado.u = Date.now();
  salvarLocal();
  if (gancho && podeSalvar) gancho(estado);
  if (!silencioso) ouvintes.forEach((o) => o(estado));
}

export const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function contar(campo, n = 1) { mudar((e) => { const d = (e.dias[hoje()] ||= { q: 0, c: 0, p: 0, s: 0 }); d[campo] = (d[campo] || 0) + n; }, { silencioso: true }); }

export function definirPosicao(rota, rotulo) { mudar((e) => { e.posicao = { rota, rotulo, t: Date.now() }; }, { silencioso: true }); }

// Mescla o estado remoto (nuvem) no local: o registro mais recente de cada item vence.
export function mesclar(remoto) {
  if (!remoto || remoto.v !== 1) return;
  mudar((e) => {
    for (const [k, r] of Object.entries(remoto.respostas || {})) { const l = e.respostas[k]; if (!l || (r.u || r.t || 0) > (l.u || l.t || 0)) e.respostas[k] = r; }
    for (const [k, r] of Object.entries(remoto.cartoes || {})) { const l = e.cartoes[k]; if (!l || (r.u || 0) > (l.u || 0)) e.cartoes[k] = r; }
    for (const [k, r] of Object.entries(remoto.leituras || {})) {
      const l = (e.leituras[k] ||= { passos: {} });
      Object.assign(l.passos, r.passos || {});
      l.fim = Math.max(l.fim || 0, r.fim || 0) || undefined;
      l.ultimo = Math.max(l.ultimo || 0, r.ultimo || 0);
    }
    for (const [k, r] of Object.entries(remoto.dias || {})) {
      const l = (e.dias[k] ||= { q: 0, c: 0, p: 0, s: 0 });
      for (const c of ['q', 'c', 'p', 's']) l[c] = Math.max(l[c] || 0, r[c] || 0);
    }
    if ((remoto.u || 0) > (e.u || 0)) { e.ajustes = { ...e.ajustes, ...(remoto.ajustes || {}) }; if (remoto.posicao && (!e.posicao || remoto.posicao.t > e.posicao.t)) e.posicao = remoto.posicao; }
  });
}

export function zerarTudo() { const aj = estado.ajustes; estado = PADRAO(); estado.ajustes = aj; salvarLocal(); ouvintes.forEach((o) => o(estado)); if (gancho && podeSalvar) gancho(estado); }

// utilidades de estatística
export function resumoQuestoes(qs, e = estado) {
  let resolvidas = 0, acertos = 0, erros = 0, favoritas = 0, anotadas = 0, tempo = 0;
  for (const q of qs) {
    const r = e.respostas[q.id]; if (!r) continue;
    if (r.n) { resolvidas++; r.ok ? acertos++ : erros++; tempo += r.ms || 0; }
    if (r.fav) favoritas++;
    if (r.nota) anotadas++;
  }
  const branco = qs.length - resolvidas;
  const liquida = acertos - erros;
  return { total: qs.length, resolvidas, acertos, erros, branco, favoritas, anotadas, tempo, liquida, taxa: resolvidas ? acertos / resolvidas : 0 };
}
