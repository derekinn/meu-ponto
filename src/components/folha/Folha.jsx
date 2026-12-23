import { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, LogOut, Moon, Settings, Sun } from 'lucide-react';
import Marca from '../ui/Marca';
import {
  DIA_VAZIO, DIAS_SEMANA, FAIXAS_EXTRA, HORAS_DIA_NORMAL, MESES, TURNOS,
  chaveDoDia, diaNormal, diasDoMes, ehFimDeSemana, horas, horasExtras, moeda, resumoDoMes,
  partesDaExtra, valorDoDia, valorSoDaExtra,
} from '../../domain';

const TEXTO_SALVAR = {
  salvando: 'Salvando…',
  salvo: 'Salvo',
  erro: 'Não salvou. Verifique a internet.',
};

// Tela principal: resumo do mês e a folha com um dia por linha.
export default function Folha({
  email, mes, onMudarMes, onIrParaHoje,
  registros, valores, turno, onTurno, onMarcar, onNota, onNotaSalvar,
  estadoSalvar, escuro, onTema, onValores, onSair,
}) {
  // Começa sempre no bruto; o líquido (com o desconto do INSS) só aparece ao clicar no botão.
  const [verLiquido, setVerLiquido] = useState(false);

  const ano = mes.getFullYear();
  const numeroMes = mes.getMonth();
  const dias = diasDoMes(ano, numeroMes);
  const resumo = resumoDoMes(dias, registros, valores, turno);
  const regras = TURNOS[turno];
  const diaPadrao = diaNormal(turno, valores);
  const extraPadrao = partesDaExtra(turno, valores);
  const adicionaisDaExtra = FAIXAS_EXTRA.map((faixa) => `${horas(faixa.adicional * 100)}%`).join(' e ');

  const hoje = new Date();
  const chaveHoje = chaveDoDia(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()));
  const ehMesAtual = ano === hoje.getFullYear() && numeroMes === hoje.getMonth();

  return (
    <div className="min-h-dvh">
      <header className="mx-auto max-w-6xl flex items-center gap-3 px-3 md:px-8 h-16">
        <Marca />
        <span className="estreito text-xl font-bold">Meu ponto</span>
        <span role="status" className={`text-sm ml-1 ${estadoSalvar === 'erro' ? 'text-vermelho font-semibold' : 'text-tinta-suave'}`}>
          {TEXTO_SALVAR[estadoSalvar] ?? ''}
        </span>
        <div className="ml-auto flex items-center">
          <button type="button" onClick={onTema} className="icone" aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}>
            {escuro ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button type="button" onClick={onValores} className="icone" aria-label="Valores do contrato">
            <Settings className="w-5 h-5" />
          </button>
          <span className="hidden md:inline text-sm text-tinta-suave ml-3 mr-1 max-w-52 truncate">{email}</span>
          <button type="button" onClick={onSair} className="icone" aria-label="Sair" title={`Sair (${email})`}>
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl md:px-8 pb-16 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-10 lg:items-start">
        {/* Resumo do mês */}
        <aside className="px-4 md:px-0 pt-2 pb-6 lg:sticky lg:top-6">
          <div className="flex items-center justify-between lg:justify-start gap-1 -mx-2">
            <button type="button" onClick={() => onMudarMes(-1)} className="icone" aria-label="Mês anterior">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="estreito text-3xl font-bold leading-none text-center lg:min-w-36">
              {MESES[numeroMes]} <span className="font-medium">{ano}</span>
            </h1>
            <button type="button" onClick={() => onMudarMes(1)} className="icone" aria-label="Próximo mês">
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
          {!ehMesAtual && (
            <button type="button" onClick={onIrParaHoje}
              className="mt-1 text-sm font-semibold text-verde underline underline-offset-4 decoration-1 block mx-auto lg:mx-0">
              Voltar para o mês atual
            </button>
          )}

          <fieldset className="mt-5">
            <legend className="text-tinta-suave">Turno neste mês</legend>
            <div role="radiogroup" aria-label="Turno neste mês"
              className="mt-2 grid grid-cols-2 gap-1 p-1 rounded-md border border-linha bg-papel">
              {Object.entries(TURNOS).map(([id, t]) => (
                <button key={id} type="button" role="radio" aria-checked={turno === id} onClick={() => onTurno(id)}
                  className={`rounded px-3 py-2 text-left ${turno === id ? 'bg-verde text-sobre-verde' : 'hover:bg-fds'}`}>
                  <span className="block font-semibold">{t.nome}</span>
                  <span className={`block text-sm numeros ${turno === id ? '' : 'text-tinta-suave'}`}>{t.horario}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-tinta-suave">{verLiquido ? 'Líquido do mês' : 'Bruto do mês'}</p>
            <button type="button" onClick={() => setVerLiquido(!verLiquido)} className="botao botao-leve botao-pequeno">
              {verLiquido ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {verLiquido ? 'Ocultar líquido' : 'Ver líquido'}
            </button>
          </div>
          <p className="mt-2 flex items-start gap-1.5 whitespace-nowrap">
            <span className="estreito text-xl font-bold mt-1">R$</span>
            <span className="impressao numeros text-[3.4rem]">{moeda(verLiquido ? resumo.liquido : resumo.bruto)}</span>
          </p>

          {verLiquido && (
            <dl className="mt-5 text-[0.95rem]">
              <div className="flex justify-between py-1.5 border-t border-linha">
                <dt className="text-tinta-suave">Bruto</dt>
                <dd className="numeros font-semibold">R$ {moeda(resumo.bruto)}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-t border-linha">
                <dt className="text-tinta-suave">
                  INSS{resumo.inss > 0 && <span className="numeros"> ({horas(resumo.aliquotaInss * 100)}%)</span>}
                </dt>
                <dd className="numeros font-semibold">− R$ {moeda(resumo.inss)}</dd>
              </div>
            </dl>
          )}

          <div className="mt-5 bg-papel border border-linha rounded-md px-4 pt-3 pb-3.5">
            <p className="text-tinta-suave">Valor do dia normal</p>
            <p className="estreito numeros text-3xl font-bold mt-0.5">R$ {moeda(diaPadrao.total)}</p>
            <dl className="mt-2 text-sm">
              <div className="flex justify-between py-0.5">
                <dt className="text-tinta-suave">{horas(HORAS_DIA_NORMAL)} h × R$ {moeda(diaPadrao.hora)}</dt>
                <dd className="numeros">R$ {moeda(diaPadrao.salario)}</dd>
              </div>
              {diaPadrao.adicionalNoturno > 0 && (
                <div className="flex justify-between py-0.5">
                  <dt className="text-tinta-suave">Adicional noturno</dt>
                  <dd className="numeros">R$ {moeda(diaPadrao.adicionalNoturno)}</dd>
                </div>
              )}
            </dl>
            <p className="mt-3 pt-3 border-t border-linha text-tinta-suave">Extra das {regras.extra.horario}</p>
            <p className="estreito numeros text-3xl font-bold mt-0.5 text-vermelho">R$ {moeda(extraPadrao.total)}</p>
            <dl className="mt-2 text-sm">
              <div className="flex justify-between py-0.5">
                <dt className="text-tinta-suave">{horas(extraPadrao.horas)} h × R$ {moeda(extraPadrao.hora)}</dt>
                <dd className="numeros">R$ {moeda(extraPadrao.horasSimples)}</dd>
              </div>
              <div className="flex justify-between py-0.5">
                <dt className="text-tinta-suave">Adicional de {adicionaisDaExtra}</dt>
                <dd className="numeros">R$ {moeda(extraPadrao.adicional)}</dd>
              </div>
              {extraPadrao.adicionalNoturno > 0 && (
                <div className="flex justify-between py-0.5">
                  <dt className="text-tinta-suave">Adicional noturno</dt>
                  <dd className="numeros">R$ {moeda(extraPadrao.adicionalNoturno)}</dd>
                </div>
              )}
            </dl>
          </div>

          <dl className="mt-5 grid grid-cols-2 lg:grid-cols-1 gap-x-6 text-[0.95rem]">
            <div className="flex justify-between py-1.5 border-t border-linha">
              <dt className="text-tinta-suave">Dias normais</dt>
              <dd className="numeros font-semibold text-roxo">{resumo.diasNormais}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-t border-linha">
              <dt className="text-tinta-suave">Extras {regras.extra.rotulo.toLowerCase()}</dt>
              <dd className="numeros font-semibold text-vermelho">{resumo.diasExtra}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-t border-linha">
              <dt className="text-tinta-suave">Fins de semana e feriados</dt>
              <dd className="numeros font-semibold text-vermelho">{resumo.fimDeSemana}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-t border-linha">
              <dt className="text-tinta-suave">Horas extras</dt>
              <dd className="numeros font-semibold">{horas(resumo.horasExtras)} h</dd>
            </div>
            <div className="col-span-2 lg:col-span-1 flex justify-between py-1.5 border-y border-linha">
              <dt className="text-tinta-suave">Valor das extras</dt>
              <dd className="numeros font-semibold">R$ {moeda(resumo.valorExtras)}</dd>
            </div>
          </dl>
        </aside>

        {/* A folha do mês */}
        <section aria-label={`Dias de ${MESES[numeroMes]}`}
          className="bg-papel border-y md:border border-linha md:rounded-md overflow-hidden">
          <div className="dia-cabecalho text-sm text-tinta-suave" aria-hidden="true">
            <span>Dia</span>
            <span>Marcação</span>
            <span className="text-right">Extra</span>
            <span className="text-right">Total do dia</span>
            <span>Anotação</span>
          </div>

          <ol className="[&>li:first-child]:max-md:border-t-0">
            {dias.map((data) => {
              const chave = chaveDoDia(data);
              const registro = registros[chave] || DIA_VAZIO;
              const fds = ehFimDeSemana(data);
              const ehHoje = chave === chaveHoje;
              const valor = valorDoDia(data, registro, valores, turno);
              const extra = horasExtras(data, registro, turno);
              const valorExtra = valorSoDaExtra(data, registro, valores, turno);
              const dia = data.getDate();
              // Cada carimbo sai um pouco torto, de um jeito diferente por dia.
              const giro = `${((dia * 7) % 5 - 2) * 0.9}deg`;

              return (
                <li key={chave} className={`dia ${fds || registro.holiday ? 'fds' : ''} ${ehHoje ? 'hoje' : ''} ${extra > 0 ? 'com-extra' : ''}`}
                  aria-current={ehHoje ? 'date' : undefined}>
                  <div className="dia-data leading-none">
                    <span className={`block estreito numeros text-2xl font-bold ${ehHoje ? 'text-verde' : ''}`}>
                      {String(dia).padStart(2, '0')}
                    </span>
                    <span className={`block mt-1 md:mt-0 text-sm ${ehHoje ? 'text-verde font-semibold' : 'text-tinta-suave'}`}>
                      {ehHoje ? 'hoje' : DIAS_SEMANA[data.getDay()]}
                    </span>
                  </div>

                  <div className="dia-marcas flex flex-wrap gap-2" style={{ '--giro': giro }}>
                    {fds ? (
                      <Carimbo extra marcado={registro.weekendWork} onClick={() => onMarcar(data, 'weekendWork')}>
                        Fim de semana
                      </Carimbo>
                    ) : (
                      <>
                        <Carimbo marcado={registro.worked} onClick={() => onMarcar(data, 'worked')}>
                          Normal
                        </Carimbo>
                        {/* Extra desativada: não dá para marcar, mas um dia já marcado ainda pode ser desmarcado. */}
                        <Carimbo extra marcado={registro.overtime} desativado={!regras.extra.ativa && !registro.overtime} onClick={() => onMarcar(data, 'overtime')}>
                          {regras.extra.rotulo}
                        </Carimbo>
                        <Carimbo extra marcado={registro.holiday} onClick={() => onMarcar(data, 'holiday')}>
                          Feriado
                        </Carimbo>
                      </>
                    )}
                  </div>

                  {/* Dia com extra: o valor da extra em destaque; o total do dia (normal + extra) mais discreto. */}
                  <span className="dia-extra numeros text-vermelho">
                    {extra > 0 && (
                      <>
                        <span className="block text-lg leading-tight font-bold">R$ {moeda(valorExtra)}</span>
                        <span className="block text-sm leading-tight">+{horas(extra)} h</span>
                      </>
                    )}
                  </span>

                  <span className={`dia-valor numeros ${extra > 0 ? 'text-tinta-suave' : 'font-semibold'}`}>
                    {valor > 0 && (
                      <>
                        {extra > 0 && <span className="md:hidden">Dia: </span>}
                        R$ {moeda(valor)}
                      </>
                    )}
                  </span>

                  <div className="dia-nota">
                    <input type="text" value={registro.notes || ''} maxLength={200}
                      aria-label={`Anotação do dia ${dia}`}
                      onChange={(e) => onNota(data, e.target.value)}
                      onBlur={(e) => onNotaSalvar(data, e.target.value)}
                      className="nota" />
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </main>
    </div>
  );
}

function Carimbo({ marcado, extra = false, desativado = false, onClick, children }) {
  const clicar = (e) => {
    // Classe só para a animação de "carimbar"; sai quando a animação termina.
    const botao = e.currentTarget;
    if (!marcado) {
      botao.classList.add('batendo');
      setTimeout(() => botao.classList.remove('batendo'), 300);
    }
    onClick();
  };
  return (
    <button type="button" aria-pressed={!!marcado} onClick={clicar} disabled={desativado}
      title={desativado ? 'Sem hora extra neste turno' : undefined} className={`carimbo ${extra ? 'extra' : ''}`}>
      {children}
    </button>
  );
}
