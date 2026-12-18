import { useState } from 'react';
import { SALARIO_PADRAO, lerNumero, salarioValido } from '../domain';
import { VALORES_PADRAO, criarValores } from '../services/firestore';
import { criarContaComEmail, entrarComEmail } from '../services/auth';

// Formulário de login e de cadastro. `aoCriarConta` recebe os valores iniciais da conta nova.
export function useLogin(salario, aoCriarConta) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [criandoConta, setCriandoConta] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      if (criandoConta) {
        const { user } = await criarContaComEmail(email, senha);
        const digitado = lerNumero(salario);
        const novos = { ...VALORES_PADRAO, salary: salarioValido(digitado) ? digitado : SALARIO_PADRAO };
        await criarValores(user.uid, novos);
        aoCriarConta(novos);
      } else {
        await entrarComEmail(email, senha);
      }
    } catch (erroLogin) {
      console.error(criandoConta ? 'Erro no cadastro:' : 'Erro no login:', erroLogin);
      setErro(criandoConta
        ? 'Não foi possível criar a conta. Confira o e-mail e use uma senha de 6 caracteres ou mais.'
        : 'E-mail ou senha incorretos.');
    } finally {
      setEnviando(false);
    }
  };

  return {
    email, setEmail, senha, setSenha, criandoConta, erro, enviando, entrar,
    setCriandoConta: (v) => { setCriandoConta(v); setErro(''); },
  };
}
