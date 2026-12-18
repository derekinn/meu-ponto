import { doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { db, APP_ID } from '../lib/firebase';
import { SALARIO_PADRAO, TURNO_PADRAO, TURNOS } from '../domain';

// Estrutura no Firestore: artifacts/{APP_ID}/users/{uid}/...
const docValores = (uid) => doc(db, 'artifacts', APP_ID, 'users', uid, 'settings', 'financial');
const docPonto = (uid) => doc(db, 'artifacts', APP_ID, 'users', uid, 'timesheet', 'main');

// salary: salário mensal; shift: último turno escolhido; shiftByMonth: turno de cada mês ("2026-12": "noturno").
export const VALORES_PADRAO = { salary: SALARIO_PADRAO, shift: TURNO_PADRAO, shiftByMonth: {} };

// Contas antigas tinham "valor do dia" e "valor da hora"; agora vale o salário.
export async function lerValores(uid) {
  const snap = await getDoc(docValores(uid));
  if (!snap.exists()) return VALORES_PADRAO;
  const dados = snap.data();
  return {
    salary: Number(dados.salary) || SALARIO_PADRAO,
    shift: TURNOS[dados.shift] ? dados.shift : TURNO_PADRAO,
    shiftByMonth: dados.shiftByMonth || {},
  };
}

export const criarValores = (uid, valores) => setDoc(docValores(uid), valores);
export const atualizarValores = (uid, parcial) => setDoc(docValores(uid), parcial, { merge: true });

// Dias marcados (atualiza sozinho se mudar em outro aparelho).
export const ouvirPonto = (uid, aoReceber, aoFalhar) =>
  onSnapshot(docPonto(uid), (snap) => aoReceber(snap.exists() ? snap.data() : {}), aoFalhar);

export const salvarPonto = (uid, registros) => setDoc(docPonto(uid), registros, { merge: true });
