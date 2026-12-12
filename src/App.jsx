import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { auth, db, APP_ID } from './firebase';
import { SALARIO_PADRAO, TURNO_PADRAO, TURNOS, DIA_VAZIO, chaveDoDia, chaveDoMes, ehFimDeSemana, lerNumero, moeda, turnoDoMes } from './calculos';
import Login from './components/Login';
import Folha from './components/Folha';
import Valores from './components/Valores';

const docValores = (uid) => doc(db, 'artifacts', APP_ID, 'users', uid, 'settings', 'financial');
const docPonto = (uid) => doc(db, 'artifacts', APP_ID, 'users', uid, 'timesheet', 'main');

// salary: salário mensal; shift: último turno escolhido; shiftByMonth: turno de cada mês ("2026-12": "noturno").
const VALORES_PADRAO = { salary: SALARIO_PADRAO, shift: TURNO_PADRAO, shiftByMonth: {} };
// Mesmo limite das regras do Firestore (firestore.rules).
const SALARIO_MAXIMO = 100000;
const salarioValido = (valor) => valor > 0 && valor < SALARIO_MAXIMO;

export default function App() {
  const [mes, setMes] = useState(() => new Date());
  const [registros, setRegistros] = useState({});
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [estadoSalvar, setEstadoSalvar] = useState(null); // null | 'salvando' | 'salvo' | 'erro'

  // Valores do contrato do usuário
  const [valores, setValores] = useState(VALORES_PADRAO);
  const [mostrarValores, setMostrarValores] = useState(false);
  const [salario, setSalario] = useState(moeda(SALARIO_PADRAO));
  const [erroValores, setErroValores] = useState('');

  // Tema escuro (fica guardado no navegador)
  const [escuro, setEscuro] = useState(() => localStorage.getItem('darkMode') === 'true');

  // Login
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [criandoConta, setCriandoConta] = useState(false);
  const [erroLogin, setErroLogin] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    localStorage.setItem('darkMode', escuro);
    document.documentElement.classList.toggle('dark', escuro);
  }, [escuro]);

  // 1. Quem está logado
  useEffect(() => onAuthStateChanged(auth, (atual) => {
    setUsuario(atual);
    if (!atual) setCarregando(false);
  }), []);

  // 2. Valores do contrato
  useEffect(() => {
    if (!usuario) return;
    getDoc(docValores(usuario.uid))
      .then((snap) => {
        if (!snap.exists()) { setValores(VALORES_PADRAO); return; }
        const dados = snap.data();
        // Contas antigas tinham "valor do dia" e "valor da hora"; agora vale o salário.
        const novos = {
          salary: Number(dados.salary) || SALARIO_PADRAO,
          shift: TURNOS[dados.shift] ? dados.shift : TURNO_PADRAO,
          shiftByMonth: dados.shiftByMonth || {},
        };
        setValores(novos);
        setSalario(moeda(novos.salary));
      })
      .catch((erro) => {
        console.error('Erro ao carregar os valores (usando o padrão):', erro);
        setValores(VALORES_PADRAO);
      });
  }, [usuario]);

  // 3. Dias marcados (atualiza sozinho se mudar em outro aparelho)
  useEffect(() => {
    if (!usuario) return;
    return onSnapshot(docPonto(usuario.uid), (snap) => {
      setRegistros(snap.exists() ? snap.data() : {});
      setCarregando(false);
    }, (erro) => {
      console.error('Erro ao ler o ponto:', erro);
      setCarregando(false);
    });
  }, [usuario]);

  const salvar = async (novos) => {
    if (!usuario) return;
    setEstadoSalvar('salvando');
    try {
      await setDoc(docPonto(usuario.uid), novos, { merge: true });
      setEstadoSalvar('salvo');
    } catch (erro) {
      console.error('Erro ao salvar:', erro);
      setEstadoSalvar('erro');
    }
  };

  const entrar = async (e) => {
    e.preventDefault();
    setErroLogin('');
    setEnviando(true);
    try {
      if (criandoConta) {
        const { user } = await createUserWithEmailAndPassword(auth, email, senha);
        const digitado = lerNumero(salario);
        const novos = { ...VALORES_PADRAO, salary: salarioValido(digitado) ? digitado : SALARIO_PADRAO };
        await setDoc(docValores(user.uid), novos);
        setValores(novos);
      } else {
        await signInWithEmailAndPassword(auth, email, senha);
      }
    } catch (erro) {
      console.error(criandoConta ? 'Erro no cadastro:' : 'Erro no login:', erro);
      setErroLogin(criandoConta
        ? 'Não foi possível criar a conta. Confira o e-mail e use uma senha de 6 caracteres ou mais.'
        : 'E-mail ou senha incorretos.');
    } finally {
      setEnviando(false);
    }
  };

  const sair = async () => {
    await signOut(auth);
    setRegistros({});
    setValores(VALORES_PADRAO);
    setEstadoSalvar(null);
  };

  const salvarValores = async () => {
    if (!usuario) return;
    const novo = lerNumero(salario);
    if (!salarioValido(novo)) {
      setErroValores('Informe um salário entre zero e 100.000, por exemplo 1890,00.');
      return;
    }
    try {
      await setDoc(docValores(usuario.uid), { salary: novo }, { merge: true });
      setValores((atuais) => ({ ...atuais, salary: novo }));
      setSalario(moeda(novo));
      setErroValores('');
      setMostrarValores(false);
    } catch {
      setErroValores('Não foi possível salvar. Verifique a internet.');
    }
  };

  // Turno do mês que está na tela; também vira o padrão dos próximos meses.
  const escolherTurno = async (turno) => {
    if (!usuario) return;
    const chaveMes = chaveDoMes(mes);
    setValores((atuais) => ({ ...atuais, shift: turno, shiftByMonth: { ...atuais.shiftByMonth, [chaveMes]: turno } }));
    setEstadoSalvar('salvando');
    try {
      await setDoc(docValores(usuario.uid), { shift: turno, shiftByMonth: { [chaveMes]: turno } }, { merge: true });
      setEstadoSalvar('salvo');
    } catch (erro) {
      console.error('Erro ao salvar o turno:', erro);
      setEstadoSalvar('erro');
    }
  };

  const fecharValores = useCallback(() => {
    setMostrarValores(false);
    setErroValores('');
    setSalario(moeda(valores.salary)); // desfaz o que foi digitado sem salvar
  }, [valores.salary]);

  const marcar = (data, campo) => {
    const fds = ehFimDeSemana(data);
    if ((campo === 'overtime' || campo === 'worked') && fds) return;

    const chave = chaveDoDia(data);
    const atual = registros[chave] || DIA_VAZIO;
    const ligado = !atual[campo];
    const registro = { ...atual, [campo]: ligado };
    // Marcar a extra já conta o dia normal; desmarcar o normal tira a extra.
    if (campo === 'overtime' && ligado) registro.worked = true;
    if (campo === 'worked' && !ligado) registro.overtime = false;

    const novos = { ...registros, [chave]: registro };
    setRegistros(novos);
    salvar(novos);
  };

  const mudarNota = (data, texto) => {
    const chave = chaveDoDia(data);
    setRegistros((atuais) => ({ ...atuais, [chave]: { ...(atuais[chave] || DIA_VAZIO), notes: texto } }));
  };

  const salvarNota = (data, texto) => {
    const chave = chaveDoDia(data);
    salvar({ ...registros, [chave]: { ...(registros[chave] || DIA_VAZIO), notes: texto } });
  };

  // Sempre vai para o dia 1, para não pular mês (ex.: de 31/01 para "fevereiro" caía em março).
  const mudarMes = (quantos) => setMes((m) => new Date(m.getFullYear(), m.getMonth() + quantos, 1));

  if (carregando) {
    return (
      <div className="min-h-dvh grid place-items-center text-tinta-suave">
        <Loader2 className="w-8 h-8 animate-spin" aria-label="Carregando" />
      </div>
    );
  }

  if (!usuario) {
    return (
      <Login
        email={email} setEmail={setEmail} senha={senha} setSenha={setSenha}
        criandoConta={criandoConta}
        setCriandoConta={(v) => { setCriandoConta(v); setErroLogin(''); }}
        salario={salario} setSalario={setSalario}
        erro={erroLogin} enviando={enviando} onEnviar={entrar}
        escuro={escuro} onTema={() => setEscuro(!escuro)}
      />
    );
  }

  return (
    <>
      <Folha
        email={usuario.email}
        mes={mes} onMudarMes={mudarMes} onIrParaHoje={() => setMes(new Date())}
        registros={registros} valores={valores}
        turno={turnoDoMes(mes, valores)} onTurno={escolherTurno}
        onMarcar={marcar} onNota={mudarNota} onNotaSalvar={salvarNota}
        estadoSalvar={estadoSalvar}
        escuro={escuro} onTema={() => setEscuro(!escuro)}
        onValores={() => setMostrarValores(true)} onSair={sair}
      />
      {mostrarValores && (
        <Valores
          salario={salario} setSalario={setSalario}
          erro={erroValores} onSalvar={salvarValores} onFechar={fecharValores}
        />
      )}
    </>
  );
}
