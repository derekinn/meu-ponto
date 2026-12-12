import { Moon, Sun } from 'lucide-react';
import Marca from './Marca';

// Tela de entrada e de criação de conta.
export default function Login({
  email, setEmail, senha, setSenha,
  criandoConta, setCriandoConta,
  valorDia, setValorDia, valorHora, setValorHora,
  erro, enviando, onEnviar,
  escuro, onTema,
}) {
  return (
    <div className="min-h-dvh flex flex-col">
      <div className="flex justify-end p-3">
        <button type="button" onClick={onTema} className="icone" aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}>
          {escuro ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      <main className="flex-1 grid place-items-center px-4 pb-16">
        <div className="w-full max-w-sm bg-papel border border-linha rounded-md px-6 pt-7 pb-8 sm:px-8">
          <div className="flex items-center gap-3">
            <Marca className="w-9 h-9" />
            <h1 className="estreito text-3xl font-bold leading-none">Meu ponto</h1>
          </div>
          <p className="mt-3 text-tinta-suave">
            {criandoConta ? 'Crie sua conta para começar a marcar seus dias.' : 'Entre para marcar seus dias e ver quanto vai receber.'}
          </p>

          <form onSubmit={onEnviar} className="mt-7 space-y-5">
            <label className="block">
              <span className="text-sm font-semibold">E-mail</span>
              <input type="email" autoComplete="email" required value={email}
                onChange={(e) => setEmail(e.target.value)} className="campo" />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Senha</span>
              <input type="password" required minLength={6} value={senha}
                autoComplete={criandoConta ? 'new-password' : 'current-password'}
                onChange={(e) => setSenha(e.target.value)} className="campo" />
              {criandoConta && <span className="block mt-1 text-sm text-tinta-suave">Pelo menos 6 caracteres.</span>}
            </label>

            {criandoConta && (
              <fieldset className="pt-1">
                <legend className="text-sm font-semibold">Valores do seu contrato</legend>
                <div className="mt-2 grid grid-cols-2 gap-5">
                  <label className="block">
                    <span className="text-sm text-tinta-suave">Valor do dia (R$)</span>
                    <input type="text" inputMode="decimal" value={valorDia}
                      onChange={(e) => setValorDia(e.target.value)} className="campo numeros" />
                  </label>
                  <label className="block">
                    <span className="text-sm text-tinta-suave">Valor da hora (R$)</span>
                    <input type="text" inputMode="decimal" value={valorHora}
                      onChange={(e) => setValorHora(e.target.value)} className="campo numeros" />
                  </label>
                </div>
                <p className="mt-2 text-sm text-tinta-suave">Dá para mudar depois.</p>
              </fieldset>
            )}

            {erro && <p role="alert" className="text-vermelho font-medium">{erro}</p>}

            <button type="submit" disabled={enviando} className="botao w-full mt-2 disabled:opacity-60">
              {criandoConta
                ? (enviando ? 'Criando conta…' : 'Criar conta')
                : (enviando ? 'Entrando…' : 'Entrar')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-tinta-suave">
            {criandoConta ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
            <button type="button" onClick={() => setCriandoConta(!criandoConta)}
              className="font-semibold text-verde underline underline-offset-4 decoration-1">
              {criandoConta ? 'Entrar' : 'Criar conta'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
