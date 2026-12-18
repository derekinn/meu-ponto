import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { turnoDoMes } from './domain';
import { sairDaConta } from './services/auth';
import { useLogin } from './hooks/useLogin';
import { usePonto } from './hooks/usePonto';
import { useTema } from './hooks/useTema';
import { useUsuario } from './hooks/useUsuario';
import { useValores } from './hooks/useValores';
import Login from './components/auth/Login';
import Folha from './components/folha/Folha';
import Valores from './components/valores/Valores';

export default function App() {
  const [mes, setMes] = useState(() => new Date());
  const { escuro, alternarTema } = useTema();
  const { usuario, verificado } = useUsuario();
  const ponto = usePonto(usuario);
  const contrato = useValores(usuario, mes, ponto.setEstadoSalvar);
  const login = useLogin(contrato.salario, contrato.setValores);

  const sair = async () => {
    await sairDaConta();
    ponto.limpar();
    contrato.limpar();
  };

  // Sempre vai para o dia 1, para não pular mês (ex.: de 31/01 para "fevereiro" caía em março).
  const mudarMes = (quantos) => setMes((m) => new Date(m.getFullYear(), m.getMonth() + quantos, 1));

  const carregando = !verificado || (usuario && !ponto.pronto);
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
        email={login.email} setEmail={login.setEmail} senha={login.senha} setSenha={login.setSenha}
        criandoConta={login.criandoConta} setCriandoConta={login.setCriandoConta}
        salario={contrato.salario} setSalario={contrato.setSalario}
        erro={login.erro} enviando={login.enviando} onEnviar={login.entrar}
        escuro={escuro} onTema={alternarTema}
      />
    );
  }

  return (
    <>
      <Folha
        email={usuario.email}
        mes={mes} onMudarMes={mudarMes} onIrParaHoje={() => setMes(new Date())}
        registros={ponto.registros} valores={contrato.valores}
        turno={turnoDoMes(mes, contrato.valores)} onTurno={contrato.escolherTurno}
        onMarcar={ponto.marcar} onNota={ponto.mudarNota} onNotaSalvar={ponto.salvarNota}
        estadoSalvar={ponto.estadoSalvar}
        escuro={escuro} onTema={alternarTema}
        onValores={contrato.abrirValores} onSair={sair}
      />
      {contrato.mostrarValores && (
        <Valores
          salario={contrato.salario} setSalario={contrato.setSalario}
          erro={contrato.erroValores} onSalvar={contrato.salvarSalario} onFechar={contrato.fecharValores}
        />
      )}
    </>
  );
}
