// Registro de respostas, favoritos e anotações (compartilhado entre o caderno de questões e os testes rápidos das aulas).
import { get, mudar, contar } from './store.js';

export function registrar(q, r, ms = 0) {
  const ok = r === q.gabarito;
  mudar((e) => {
    const x = (e.respostas[q.id] ||= { n: 0, acertos: 0, hist: [] });
    x.n += 1; if (ok) x.acertos += 1;
    x.ok = ok; x.r = r; x.t = Date.now(); x.u = x.t; x.ms = Math.min(ms, 3600000);
    (x.hist ||= []).push({ t: x.t, r, ok, ms: x.ms });
    if (x.hist.length > 10) x.hist = x.hist.slice(-10);
  }, { silencioso: true });
  contar('q');
  return ok;
}

export function alternarFavorita(id) {
  let v = false;
  mudar((e) => { const x = (e.respostas[id] ||= { n: 0, acertos: 0, hist: [] }); x.fav = !x.fav; x.u = Date.now(); v = x.fav; }, { silencioso: true });
  return v;
}

export function salvarNota(id, texto) {
  mudar((e) => { const x = (e.respostas[id] ||= { n: 0, acertos: 0, hist: [] }); x.nota = texto.trim().slice(0, 1500) || undefined; x.u = Date.now(); }, { silencioso: true });
}

export const feita = (id) => get().respostas[id] && get().respostas[id].n > 0;

export function dificuldadePessoal(id) {
  const r = get().respostas[id]; if (!r || !r.n) return null;
  return r.acertos / r.n;
}
