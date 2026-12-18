import { useEffect, useState } from 'react';
import { DIA_VAZIO, chaveDoDia, ehFimDeSemana } from '../domain';
import { ouvirPonto, salvarPonto } from '../services/firestore';

// Dias marcados do usuário: leitura em tempo real, marcação e notas.
export function usePonto(usuario) {
  const [registros, setRegistros] = useState({});
  const [pronto, setPronto] = useState(false); // já chegou a primeira resposta do banco
  const [estadoSalvar, setEstadoSalvar] = useState(null); // null | 'salvando' | 'salvo' | 'erro'

  const uid = usuario?.uid;

  useEffect(() => {
    if (!uid) return;
    return ouvirPonto(uid, (dados) => {
      setRegistros(dados);
      setPronto(true);
    }, (erro) => {
      console.error('Erro ao ler o ponto:', erro);
      setPronto(true);
    });
  }, [uid]);

  const salvar = async (novos) => {
    if (!uid) return;
    setEstadoSalvar('salvando');
    try {
      await salvarPonto(uid, novos);
      setEstadoSalvar('salvo');
    } catch (erro) {
      console.error('Erro ao salvar:', erro);
      setEstadoSalvar('erro');
    }
  };

  const marcar = (data, campo) => {
    const fds = ehFimDeSemana(data);
    if ((campo === 'overtime' || campo === 'worked' || campo === 'holiday') && fds) return;

    const chave = chaveDoDia(data);
    const atual = registros[chave] || DIA_VAZIO;
    const ligado = !atual[campo];
    const registro = { ...atual, [campo]: ligado };
    // Marcar a extra já conta o dia normal; desmarcar o normal tira a extra.
    if (campo === 'overtime' && ligado) registro.worked = true;
    if (campo === 'worked' && !ligado) registro.overtime = false;
    // Feriado trabalhado paga como fim de semana: não soma com o dia normal nem com a extra.
    if (campo === 'holiday' && ligado) { registro.worked = false; registro.overtime = false; }
    if ((campo === 'worked' || campo === 'overtime') && ligado) registro.holiday = false;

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

  // Chamado ao sair da conta.
  const limpar = () => {
    setRegistros({});
    setPronto(false);
    setEstadoSalvar(null);
  };

  return { registros, pronto, estadoSalvar, setEstadoSalvar, marcar, mudarNota, salvarNota, limpar };
}
