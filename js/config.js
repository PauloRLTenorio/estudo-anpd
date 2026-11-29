// Configuração do site. A configuração web do Firebase é PÚBLICA por desenho:
// quem protege os dados salvos são as regras do Firestore (firestore.rules), não o sigilo destes valores.
export const CONFIG = {
  sdk: '12.19.0',
  firebase: {
    apiKey: 'AIzaSyD3t1TyD-VWDVId7ZhWR609u8zBIIoZfe4',
    authDomain: 'anpd-estudo.firebaseapp.com',
    projectId: 'anpd-estudo',
    storageBucket: 'anpd-estudo.firebasestorage.app',
    messagingSenderId: '907040684491',
    appId: '1:907040684491:web:856bfb30187ea220299e4e',
  },
  whatsapp: '5582999861652',
  whatsappExibir: '(82) 99986-1652',
  whatsappMensagem: 'Olá! Entrei no site Estudo ANPD e vi que salvar o progresso exige permissão. Poderia liberar meu acesso?',
};
