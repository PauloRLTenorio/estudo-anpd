// Estado do estudo. Fica sempre no navegador (localStorage); se o dono estiver logado, também na nuvem (Firestore).
const KEY = 'estudo-anpd:v1';

const PADRAO = () => ({
  v: 1, u: 0,
  ajustes: { tema: 'auto', tam: 100, fonte: 'sistema', espaco: 'normal', passo: true, ouvirVel: 1, pontuacao: 'liquida', meta: 20, reduzir: false },
  leituras: {},   // aulaId -> { passos: {n:true}, fim: ts, ultimo: n }
  respostas: {},  // qid -> { n, acertos, ok, r, t, ms, fav, nota, u, hist: [{t,r,ok,ms}] }
  cartoes: {},    // id -> { box, due, n, u }
  dias: {},       // YYYY-MM-DD -> { q, c, p, s }
  posicao: null,  // onde parou { rota, rotulo, t }
});

let estado = carregar();
const ouvintes = new Set();
let cancelarNuvem = null;
let gancho = null; // função chamada após cada mudança (sincronização com a nuvem)

function carregar() {
  try {
    const bruto = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (bruto && bruto.v === 1) return { ...PADRAO(), ...bruto, ajustes: { ...PADRAO().ajustes, ...(bruto.ajustes || {}) } };
  } catch (e) { /* estado corrompido: começa limpo */ }
  return PADRAO();
}
function salvarLocal() { try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch (e) { /* cheio ou bloqueado */ } }

export const get = () => estado;
export const inscrever = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
export const definirGancho = (fn) => { gancho = fn; };

export function mudar(fn, { silencioso = false } = {}) {
  fn(estado);
  estado.u = Date.now();
  salvarLocal();
  if (gancho) gancho(estado);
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

export function zerarTudo() { estado = PADRAO(); salvarLocal(); ouvintes.forEach((o) => o(estado)); if (gancho) gancho(estado); }
export function zerarRespostas(ids) { mudar((e) => { for (const id of ids) delete e.respostas[id]; }); }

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
