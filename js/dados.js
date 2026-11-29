// Carregamento do conteúdo estático (JSON no próprio repositório) e das leis.
import { definirIndice } from './refs.js';

const cache = new Map();
async function json(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });
  cache.set(url, p);
  try { return await p; } catch (e) { cache.delete(url); throw e; }
}

export const indice = () => json('conteudo/index.json');
export const aula = (id) => json(`conteudo/aulas/${id}.json`);
export const questoes = (modulo) => json(`conteudo/${modulo}/questoes.json`);
export const cartoes = (modulo) => json(`conteudo/${modulo}/cartoes.json`);
export const mapa = (id) => json(`conteudo/mapas/${id}.json`);
export const lei = (id) => json(`leis/${id}.json`);
export async function iniciarLeis() { const i = await json('leis/indice.json'); definirIndice(i.ids); return i; }

export async function todasQuestoes() {
  const ix = await indice();
  const lotes = await Promise.all(ix.modulos.map((m) => questoes(m.id).then((q) => q.questoes.map((x) => ({ ...x, modulo: m.id }))).catch(() => [])));
  return lotes.flat();
}
export async function todosCartoes() {
  const ix = await indice();
  const lotes = await Promise.all(ix.modulos.map((m) => cartoes(m.id).then((q) => q.cartoes.map((x) => ({ ...x, modulo: m.id }))).catch(() => [])));
  return lotes.flat();
}
