import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { auth, db, APP_ID } from './firebase';
import { VALORES_PADRAO, DIA_VAZIO, chaveDoDia, ehFimDeSemana, lerNumero } from './calculos';
import Login from './components/Login';
import Folha from './components/Folha';
import Valores from './components/Valores';

const docValores = (uid) => doc(db, 'artifacts', APP_ID, 'users', uid, 'settings', 'financial');
const docPonto = (uid) => doc(db, 'artifacts', APP_ID, 'users', uid, 'timesheet', 'main');

export default function App() {
  const [mes, setMes] = useState(() => new Date());
  const [registros, setRegistros] = useState({});
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [estadoSalvar, setEstadoSalvar] = useState(null); // null | 'salvando' | 'salvo' | 'erro'

  // Valores do contrato do usuário
  const [valores, setValores] = useState(VALORES_PADRAO);
  const [mostrarValores, setMostrarValores] = useState(false);
  const [valorDia, setValorDia] = useState(String(VALORES_PADRAO.dailyValue));
  const [valorHora, setValorHora] = useState(String(VALORES_PADRAO.hourlyRate));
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
        setValores({
          dailyValue: Number(dados.dailyValue) || VALORES_PADRAO.dailyValue,
          hourlyRate: Number(dados.hourlyRate) || VALORES_PADRAO.hourlyRate,
        });
        setValorDia(String(dados.dailyValue));
        setValorHora(String(dados.hourlyRate));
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
        const novos = {
          dailyValue: lerNumero(valorDia) || VALORES_PADRAO.dailyValue,
          hourlyRate: lerNumero(valorHora) || VALORES_PADRAO.hourlyRate,
        };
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
    const dia = lerNumero(valorDia);
    const hora = lerNumero(valorHora);
    if (!(dia > 0) || !(hora > 0)) {
      setErroValores('Informe valores maiores que zero, por exemplo 78,00.');
      return;
    }
    try {
      const novos = { dailyValue: dia, hourlyRate: hora };
      await setDoc(docValores(usuario.uid), novos);
      setValores(novos);
      setErroValores('');
      setMostrarValores(false);
    } catch {
      setErroValores('Não foi possível salvar. Verifique a internet.');
    }
  };

  const fecharValores = useCallback(() => {
    setMostrarValores(false);
    setErroValores('');
  }, []);

  const marcar = (data, campo) => {
    const fds = ehFimDeSemana(data);
    if ((campo === 'overtime' || campo === 'worked') && fds) return;

    const chave = chaveDoDia(data);
    const atual = registros[chave] || DIA_VAZIO;
    const ligado = !atual[campo];
    const registro = { ...atual, [campo]: ligado };
    // Extra até 05h já conta o dia normal; desmarcar o normal tira a extra.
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
        valorDia={valorDia} setValorDia={setValorDia} valorHora={valorHora} setValorHora={setValorHora}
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
        onMarcar={marcar} onNota={mudarNota} onNotaSalvar={salvarNota}
        estadoSalvar={estadoSalvar}
        escuro={escuro} onTema={() => setEscuro(!escuro)}
        onValores={() => setMostrarValores(true)} onSair={sair}
      />
      {mostrarValores && (
        <Valores
          valorDia={valorDia} setValorDia={setValorDia}
          valorHora={valorHora} setValorHora={setValorHora}
          erro={erroValores} onSalvar={salvarValores} onFechar={fecharValores}
        />
      )}
    </>
  );
}
