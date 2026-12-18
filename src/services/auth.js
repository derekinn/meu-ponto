import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

export const observarUsuario = (aoMudar) => onAuthStateChanged(auth, aoMudar);
export const entrarComEmail = (email, senha) => signInWithEmailAndPassword(auth, email, senha);
export const criarContaComEmail = (email, senha) => createUserWithEmailAndPassword(auth, email, senha);
export const sairDaConta = () => signOut(auth);
