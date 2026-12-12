import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

// Janela para mudar o valor do dia e da hora.
export default function Valores({ valorDia, setValorDia, valorHora, setValorHora, erro, onSalvar, onFechar }) {
  const primeiroCampo = useRef(null);

  useEffect(() => {
    primeiroCampo.current?.focus();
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
        <p className="mt-1 text-tinta-suave">Usados no valor de cada dia e das horas extras.</p>

        <form onSubmit={(e) => { e.preventDefault(); onSalvar(); }} className="mt-6">
          <div className="grid grid-cols-2 gap-5">
            <label className="block">
              <span className="text-sm font-semibold">Valor do dia (R$)</span>
              <input ref={primeiroCampo} type="text" inputMode="decimal" value={valorDia}
                onChange={(e) => setValorDia(e.target.value)} className="campo numeros" />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Valor da hora (R$)</span>
              <input type="text" inputMode="decimal" value={valorHora}
                onChange={(e) => setValorHora(e.target.value)} className="campo numeros" />
            </label>
          </div>

          {erro && <p role="alert" className="mt-4 text-vermelho font-medium">{erro}</p>}

          <div className="mt-7 flex gap-3">
            <button type="button" onClick={onFechar} className="botao botao-leve flex-1">Cancelar</button>
            <button type="submit" className="botao flex-1">Salvar valores</button>
          </div>
        </form>
      </div>
    </div>
  );
}
