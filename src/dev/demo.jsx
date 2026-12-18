/* eslint-disable react-refresh/only-export-components */
// Página de demonstração, só para desenvolvimento: abre as telas com dados de exemplo,
// sem Firebase e sem login. Rodar `npm run dev` e abrir http://localhost:5173/demo.html
//   ?tela=login | ?tela=cadastro | ?tela=valores   e   &escuro=1
// Não entra no site publicado (o build só usa o index.html).
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/doto/full.css';
import '../styles/index.css';
import Folha from '../components/folha/Folha';
import Login from '../components/auth/Login';
import Valores from '../components/valores/Valores';
import { SALARIO_PADRAO, DIA_VAZIO, chaveDoDia, diasDoMes, ehFimDeSemana } from '../domain';

const params = new URLSearchParams(location.search);

function exemplo(mes) {
  const registros = {};
  const hoje = new Date();
  for (const dia of diasDoMes(mes.getFullYear(), mes.getMonth())) {
    if (dia > hoje) break;
    const n = dia.getDate();
    if (ehFimDeSemana(dia)) {
      if (n % 3 === 0) registros[chaveDoDia(dia)] = { ...DIA_VAZIO, weekendWork: true };
    } else if (n % 9 !== 0) {
      registros[chaveDoDia(dia)] = { ...DIA_VAZIO, worked: true, overtime: n % 3 === 1, notes: n === 4 ? 'Fechamento do estoque' : '' };
    }
  }
  return registros;
}

function Demo() {
  const [escuro, setEscuro] = useState(params.get('escuro') === '1');
  const [mes, setMes] = useState(() => new Date());
  const [registros, setRegistros] = useState(() => exemplo(new Date()));
  const [turno, setTurno] = useState(params.get('turno') || 'diurno');
  const [salario, setSalario] = useState('1.890,00');
  const [mostrarValores, setMostrarValores] = useState(params.get('tela') === 'valores');
  const [criandoConta, setCriandoConta] = useState(params.get('tela') === 'cadastro');
  const [texto, setTexto] = useState({ email: '', senha: '', salario: '1.890,00' });

  useEffect(() => { document.documentElement.classList.toggle('dark', escuro); }, [escuro]);

  if (params.get('tela') === 'login' || params.get('tela') === 'cadastro') {
    return (
      <Login
        email={texto.email} setEmail={(email) => setTexto({ ...texto, email })}
        senha={texto.senha} setSenha={(senha) => setTexto({ ...texto, senha })}
        criandoConta={criandoConta} setCriandoConta={setCriandoConta}
        salario={texto.salario} setSalario={(salario) => setTexto({ ...texto, salario })}
        erro={params.get('erro') ? 'E-mail ou senha incorretos.' : ''} enviando={false}
        onEnviar={(e) => e.preventDefault()}
        escuro={escuro} onTema={() => setEscuro(!escuro)}
      />
    );
  }

  const marcar = (data, campo) => {
    const chave = chaveDoDia(data);
    const atual = registros[chave] || DIA_VAZIO;
    const registro = { ...atual, [campo]: !atual[campo] };
    if (campo === 'overtime' && registro.overtime) registro.worked = true;
    if (campo === 'worked' && !registro.worked) registro.overtime = false;
    if (campo === 'holiday' && registro.holiday) { registro.worked = false; registro.overtime = false; }
    if ((campo === 'worked' || campo === 'overtime') && registro[campo]) registro.holiday = false;
    setRegistros({ ...registros, [chave]: registro });
  };

  return (
    <>
      <Folha
        email="teste@exemplo.com"
        mes={mes} onMudarMes={(n) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1))}
        onIrParaHoje={() => setMes(new Date())}
        registros={registros} valores={{ salary: SALARIO_PADRAO }}
        turno={turno} onTurno={setTurno}
        onMarcar={marcar}
        onNota={(data, notes) => setRegistros({ ...registros, [chaveDoDia(data)]: { ...(registros[chaveDoDia(data)] || DIA_VAZIO), notes } })}
        onNotaSalvar={() => {}}
        estadoSalvar="salvo"
        escuro={escuro} onTema={() => setEscuro(!escuro)}
        onValores={() => setMostrarValores(true)} onSair={() => {}}
      />
      {mostrarValores && (
        <Valores salario={salario} setSalario={setSalario}
          erro="" onSalvar={() => setMostrarValores(false)} onFechar={() => setMostrarValores(false)} />
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><Demo /></StrictMode>);
