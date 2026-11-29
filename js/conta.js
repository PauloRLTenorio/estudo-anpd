// Conta Google e sincronização na nuvem.
// Leitura (aulas, mapas, leis) é aberta. Questões, cartões, testes e progresso são só para contas autorizadas pelo dono
// (e-mail cadastrado em config/dono no Firestore). Outras contas veem um aviso com o WhatsApp do dono.
import { CONFIG } from './config.js';
import { get, mesclar, definirGancho, permitirSalvar, limparProgresso, FLAG_CONTA } from './store.js';

let S = null;
const estadoConta = { modo: 'anonimo', email: '', nome: '', foto: '' }; // anonimo | verificando | dono | negado
const ouvintes = new Set();
export const conta = () => estadoConta;
export const liberado = () => estadoConta.modo === 'dono';
export const aoMudarConta = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
const avisar = () => ouvintes.forEach((o) => o(estadoConta));
export const linkWhatsApp = () => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.whatsappMensagem)}`;

async function sdk() {
  if (S) return S;
  const base = `https://www.gstatic.com/firebasejs/${CONFIG.sdk}/`;
  const [appM, authM, fsM] = await Promise.all([import(`${base}firebase-app.js`), import(`${base}firebase-auth.js`), import(`${base}firebase-firestore-lite.js`)]);
  const app = appM.initializeApp(CONFIG.firebase);
  S = { authM, fsM, auth: authM.getAuth(app), db: fsM.getFirestore(app) };
  return S;
}

async function souDono() {
  const s = await sdk();
  try { return (await s.fsM.getDoc(s.fsM.doc(s.db, 'config', 'dono'))).exists(); }
  catch (e) { if (e && (e.code === 'permission-denied' || /permission/i.test(String(e.message)))) return false; throw e; }
}

async function registrarTentativa(user) {
  const s = await sdk();
  try { await s.fsM.setDoc(s.fsM.doc(s.db, 'tentativas', user.uid), { uid: user.uid, email: user.email || '', nome: (user.displayName || '').slice(0, 80), em: s.fsM.serverTimestamp() }); } catch (e) { /* o bloqueio vale mesmo sem registro */ }
}

let timer = null, enviando = false, pendente = false;
async function enviar() {
  if (estadoConta.modo !== 'dono') return;
  if (enviando) { pendente = true; return; }
  enviando = true;
  try {
    const s = await sdk();
    const e = JSON.parse(JSON.stringify(get()));
    for (const r of Object.values(e.respostas)) if (r.hist && r.hist.length > 6) r.hist = r.hist.slice(-6);
    await s.fsM.setDoc(s.fsM.doc(s.db, 'estudo', 'estado'), { ...e, atualizadoEm: s.fsM.serverTimestamp() });
    estadoConta.ultimoEnvio = Date.now(); estadoConta.erro = '';
  } catch (err) { estadoConta.erro = err.code || err.message || 'erro'; }
  enviando = false; avisar();
  if (pendente) { pendente = false; agendar(); }
}
function agendar() { clearTimeout(timer); timer = setTimeout(enviar, 2500); }

async function puxar() {
  const s = await sdk();
  const d = await s.fsM.getDoc(s.fsM.doc(s.db, 'estudo', 'estado'));
  if (d.exists()) mesclar(d.data());
}

async function aoUsuario(user, { interativo }) {
  if (!user) {
    if (estadoConta.modo === 'dono') { permitirSalvar(false); limparProgresso(); }
    estadoConta.modo = 'anonimo'; estadoConta.email = ''; avisar(); return;
  }
  estadoConta.email = user.email || ''; estadoConta.nome = user.displayName || ''; estadoConta.foto = user.photoURL || '';
  try {
    if (await souDono()) {
      permitirSalvar(true);
      localStorage.setItem(FLAG_CONTA, '1');
      definirGancho(agendar);
      await puxar();
      estadoConta.modo = 'dono'; avisar();
      agendar();
    } else {
      estadoConta.modo = 'negado'; avisar();
      await registrarTentativa(user);
      const s = await sdk(); await s.authM.signOut(s.auth);
      localStorage.removeItem(FLAG_CONTA); permitirSalvar(false);
      estadoConta.modo = 'anonimo'; avisar();
      if (interativo) document.dispatchEvent(new CustomEvent('estudo:negado', { detail: { zap: linkWhatsApp(), exibir: CONFIG.whatsappExibir, email: user.email || '' } }));
    }
  } catch (e) { estadoConta.erro = e.code || e.message || 'erro'; estadoConta.modo = 'anonimo'; avisar(); }
}

// Retorna quando a situação da conta estiver definida (ou após um tempo limite, se estiver sem rede).
export function iniciarConta() {
  if (!localStorage.getItem(FLAG_CONTA)) return Promise.resolve();
  estadoConta.modo = 'verificando'; avisar();
  return new Promise((resolve) => {
    const fim = () => resolve();
    const limite = setTimeout(() => { if (estadoConta.modo === 'verificando') { estadoConta.modo = 'anonimo'; avisar(); } fim(); }, 8000);
    sdk().then((s) => s.authM.onAuthStateChanged(s.auth, async (u) => { await aoUsuario(u, { interativo: false }); clearTimeout(limite); fim(); }))
      .catch(() => { clearTimeout(limite); estadoConta.modo = 'anonimo'; avisar(); fim(); });
  });
}

export async function entrar() {
  const s = await sdk();
  const prov = new s.authM.GoogleAuthProvider(); prov.setCustomParameters({ prompt: 'select_account' });
  const r = await s.authM.signInWithPopup(s.auth, prov);
  await aoUsuario(r.user, { interativo: true });
}

export async function sair() {
  const s = await sdk(); await s.authM.signOut(s.auth);
  localStorage.removeItem(FLAG_CONTA); definirGancho(null); permitirSalvar(false); limparProgresso();
  estadoConta.modo = 'anonimo'; estadoConta.email = ''; avisar();
}
