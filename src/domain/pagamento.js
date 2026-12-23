import {
  ADICIONAL_FIM_DE_SEMANA, ADICIONAL_NOTURNO, FAIXAS_EXTRA, HORAS_DIA_NORMAL, HORAS_FIM_DE_SEMANA, HORAS_NO_MES, SALARIO_PADRAO,
} from './constantes';
import { chaveDoDia, ehFimDeSemana } from './datas';
import { calcularInss } from './inss';
import { TURNOS } from './turnos';

export const valorDaHora = (valores) => (valores.salary || SALARIO_PADRAO) / HORAS_NO_MES;

// Partes do dia normal de um turno (para o card "Valor do dia normal").
export function diaNormal(turno, valores) {
  const hora = valorDaHora(valores);
  const regras = TURNOS[turno];
  const salario = HORAS_DIA_NORMAL * hora;
  const adicionalNoturno = regras.horasNoturnasDoDia * hora * ADICIONAL_NOTURNO;
  return { hora, salario, adicionalNoturno, total: salario + adicionalNoturno };
}

// Extra de dia de semana: 2 h a 50% + 2 h a 60%; no turno noturno soma o adicional noturno (20% da hora) em cada hora.
// Separado em partes para o resumo mostrar de onde sai o valor.
export function partesDaExtra(turno, valores) {
  const hora = valorDaHora(valores);
  const extra = TURNOS[turno].extra;
  const horasSimples = extra.horas * hora;
  const adicional = FAIXAS_EXTRA.reduce((soma, faixa) => soma + faixa.horas * hora * faixa.adicional, 0);
  const adicionalNoturno = extra.noturna ? extra.horas * hora * ADICIONAL_NOTURNO : 0;
  return { hora, horas: extra.horas, horasSimples, adicional, adicionalNoturno, total: horasSimples + adicional + adicionalNoturno };
}

export const valorDaExtra = (turno, valores) => partesDaExtra(turno, valores).total;

// Trabalho em sábado/domingo (marcado como fim de semana) ou em feriado de dia de semana.
export const trabalhouEmFolga = (data, registro) =>
  !!registro && (ehFimDeSemana(data) ? !!registro.weekendWork : !!registro.holiday);

export function valorDoDia(data, registro, valores, turno) {
  if (!registro) return 0;
  const diaSemana = data.getDay();
  const sabado = diaSemana === 6;
  const domingo = diaSemana === 0;
  const hora = valorDaHora(valores);
  let total = 0;

  // Sábado, domingo e feriado valem igual: 100% de adicional em todas as horas.
  if (trabalhouEmFolga(data, registro)) {
    const fator = 1 + ADICIONAL_FIM_DE_SEMANA;
    const adicionalNoturno = 1.5 * hora * fator * ADICIONAL_NOTURNO;
    total += HORAS_FIM_DE_SEMANA * hora * fator + adicionalNoturno;
  }

  if (!sabado && !domingo && !registro.holiday) {
    if (registro.worked) total += diaNormal(turno, valores).total;
    if (registro.overtime) total += valorDaExtra(turno, valores);
  }
  return total;
}

export function valorSoDaExtra(data, registro, valores, turno) {
  if (!registro) return 0;
  const total = valorDoDia(data, registro, valores, turno);
  if (!trabalhouEmFolga(data, registro) && registro.worked) {
    return Math.max(0, total - diaNormal(turno, valores).total);
  }
  return total;
}

// Horas extras pagas no dia (hora noturna já conta reduzida).
export function horasExtras(data, registro, turno) {
  if (!registro) return 0;
  if (trabalhouEmFolga(data, registro)) return HORAS_FIM_DE_SEMANA;
  if (!ehFimDeSemana(data) && registro.overtime) return TURNOS[turno].extra.horas;
  return 0;
}

export function resumoDoMes(dias, registros, valores, turno) {
  const resumo = dias.reduce((acc, dia) => {
    const registro = registros[chaveDoDia(dia)];
    const folga = trabalhouEmFolga(dia, registro);
    if (registro?.worked && !folga) acc.diasNormais++;
    if (registro?.overtime && !folga) acc.diasExtra++;
    if (folga) acc.fimDeSemana++; // fim de semana ou feriado
    acc.bruto += valorDoDia(dia, registro, valores, turno);
    acc.horasExtras += horasExtras(dia, registro, turno);
    acc.valorExtras += valorSoDaExtra(dia, registro, valores, turno);
    return acc;
  }, { diasNormais: 0, diasExtra: 0, fimDeSemana: 0, bruto: 0, horasExtras: 0, valorExtras: 0 });

  resumo.inss = dias.length ? calcularInss(resumo.bruto, dias[0].getFullYear()) : 0;
  resumo.aliquotaInss = resumo.bruto > 0 ? resumo.inss / resumo.bruto : 0;
  resumo.liquido = resumo.bruto - resumo.inss;
  return resumo;
}
