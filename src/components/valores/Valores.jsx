import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { HORAS_NO_MES, lerNumero, moeda } from '../../domain';

// Janela para mudar o salário (a hora sai dele: salário ÷ 200 h).
export default function Valores({ salario, setSalario, erro, onSalvar, onFechar }) {
  const campo = useRef(null);
  const numero = lerNumero(salario);

  useEffect(() => {
    campo.current?.focus();
    const fecharNoEsc = (e) => { if (e.key === 'Escape') onFechar(); };
    window.addEventListener('keydown', fecharNoEsc);
    return () => window.removeEventListener('keydown', fecharNoEsc);
  }, [onFechar]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center bg-black/45" onClick={onFechar}>
      <div role="dialog" aria-modal="true" aria-labelledby="titulo-valores"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-sm bg-papel border-t sm:border border-linha sm:rounded-md px-6 pt-5 pb-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="titulo-valores" className="estreito text-2xl font-bold pt-1.5">Valores do contrato</h2>
          <button type="button" onClick={onFechar} className="icone -mr-2" aria-label="Fechar">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-1 text-tinta-suave">O valor da hora é o salário dividido por {HORAS_NO_MES} h.</p>

        <form onSubmit={(e) => { e.preventDefault(); onSalvar(); }} className="mt-6">
          <label className="block">
            <span className="text-sm font-semibold">Salário mensal (R$)</span>
            <input ref={campo} type="text" inputMode="decimal" value={salario}
              onChange={(e) => setSalario(e.target.value)} className="campo numeros" />
          </label>
          <p className="mt-2 text-sm text-tinta-suave numeros">
            {numero > 0 ? `Hora: R$ ${moeda(numero / HORAS_NO_MES)}` : 'Digite o salário, por exemplo 1890,00.'}
          </p>

          {erro && <p role="alert" className="mt-4 text-vermelho font-medium">{erro}</p>}

          <div className="mt-7 flex gap-3">
            <button type="button" onClick={onFechar} className="botao botao-leve flex-1">Cancelar</button>
            <button type="submit" className="botao flex-1">Salvar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
