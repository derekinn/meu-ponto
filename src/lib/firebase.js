import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuração pública do app web do Firebase (a proteção real são as regras do Firestore).
const firebaseConfig = {
  apiKey: "AIzaSyBS4HSc6Oen9kitBpczNYhPlTdXDwFFyw4",
  authDomain: "controleponto-384ec.firebaseapp.com",
  projectId: "controleponto-384ec",
  storageBucket: "controleponto-384ec.firebasestorage.app",
  messagingSenderId: "1040081706116",
  appId: "1:1040081706116:web:758f4459779ea597d836d1"
};

const app = initializeApp(firebaseConfig);
// Só login por e-mail e senha: sem o carregador de popup/redirect do getAuth(), que puxa
// scripts e iframes do Google. Assim a política de segurança (CSP) do site pode ser bem fechada.
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
});
export const db = getFirestore(app);

// Pasta dos dados no Firestore: artifacts/{APP_ID}/users/{uid}/...
export const APP_ID = "meu-ponto-oficial";
