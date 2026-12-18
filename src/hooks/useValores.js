import { useCallback, useEffect, useState } from 'react';
import { chaveDoMes, lerNumero, moeda, salarioValido } from '../domain';
import { VALORES_PADRAO, atualizarValores, lerValores } from '../services/firestore';

// Valores do contrato do usuário (salário e turno), com o formulário de edição do salário.
export function useValores(usuario, mes, setEstadoSalvar) {
  const [valores, setValores] = useState(VALORES_PADRAO);
  const [mostrarValores, setMostrarValores] = useState(false);
  const [salario, setSalario] = useState(moeda(VALORES_PADRAO.salary));
  const [erroValores, setErroValores] = useState('');

  const uid = usuario?.uid;

  useEffect(() => {
    if (!uid) return;
    lerValores(uid)
      .then((novos) => {
        setValores(novos);
        setSalario(moeda(novos.salary));
      })
      .catch((erro) => {
        console.error('Erro ao carregar os valores (usando o padrão):', erro);
        setValores(VALORES_PADRAO);
      });
  }, [uid]);

  const salvarSalario = async () => {
    if (!uid) return;
    const novo = lerNumero(salario);
    if (!salarioValido(novo)) {
      setErroValores('Informe um salário entre zero e 100.000, por exemplo 1890,00.');
      return;
    }
    try {
      await atualizarValores(uid, { salary: novo });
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
    if (!uid) return;
    const chaveMes = chaveDoMes(mes);
    setValores((atuais) => ({ ...atuais, shift: turno, shiftByMonth: { ...atuais.shiftByMonth, [chaveMes]: turno } }));
    setEstadoSalvar('salvando');
    try {
      await atualizarValores(uid, { shift: turno, shiftByMonth: { [chaveMes]: turno } });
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

  // Chamado ao sair da conta.
  const limpar = () => setValores(VALORES_PADRAO);

  return {
    valores, setValores, salario, setSalario, erroValores,
    mostrarValores, abrirValores: () => setMostrarValores(true), fecharValores,
    salvarSalario, escolherTurno, limpar,
  };
}
