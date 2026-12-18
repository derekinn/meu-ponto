import {
  ADICIONAL_EXTRA, ADICIONAL_NOTURNO, HORAS_DIA_NORMAL, HORAS_FIM_DE_SEMANA, HORAS_NO_MES, SALARIO_PADRAO,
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

export function valorDaExtra(turno, valores) {
  const hora = valorDaHora(valores);
  const extra = TURNOS[turno].extra;
  const comAdicional = extra.horas * hora * (1 + ADICIONAL_EXTRA);
  return extra.noturna ? comAdicional * (1 + ADICIONAL_NOTURNO) : comAdicional;
}

export function valorDoDia(data, registro, valores, turno) {
  if (!registro) return 0;
  const diaSemana = data.getDay();
  const sabado = diaSemana === 6;
  const domingo = diaSemana === 0;
  const hora = valorDaHora(valores);
  let total = 0;

  // Fim de semana: mesmas regras de antes, com a hora nova.
  if (registro.weekendWork && (sabado || domingo)) {
    const adicionalNoturno = 1.5 * hora * 2.0 * ADICIONAL_NOTURNO;
    if (sabado) {
      total += 2 * hora * 1.5 + 2 * hora * 1.6 + 3.5 * hora * 2.0 + adicionalNoturno;
    } else {
      total += 7.5 * hora * 2.0 + adicionalNoturno;
    }
  }

  if (!sabado && !domingo) {
    if (registro.worked) total += diaNormal(turno, valores).total;
    if (registro.overtime) total += valorDaExtra(turno, valores);
  }
  return total;
}

export function valorSoDaExtra(data, registro, valores, turno) {
  if (!registro) return 0;
  const total = valorDoDia(data, registro, valores, turno);
  if (!registro.weekendWork && registro.worked) {
    return Math.max(0, total - diaNormal(turno, valores).total);
  }
  return total;
}

// Horas extras pagas no dia (hora noturna já conta reduzida).
export function horasExtras(data, registro, turno) {
  if (!registro) return 0;
  const fds = ehFimDeSemana(data);
  if (fds && registro.weekendWork) return HORAS_FIM_DE_SEMANA;
  if (!fds && registro.overtime) return TURNOS[turno].extra.horas;
  return 0;
}

export function resumoDoMes(dias, registros, valores, turno) {
  const resumo = dias.reduce((acc, dia) => {
    const registro = registros[chaveDoDia(dia)];
    if (registro?.worked) acc.diasNormais++;
    if (registro?.overtime) acc.diasExtra++;
    if (registro?.weekendWork) acc.fimDeSemana++;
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
