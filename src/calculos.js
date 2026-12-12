// Regras de cálculo do ponto. As mesmas da versão anterior, só separadas da tela.

// Valores usados quando o usuário não configurou os dele.
export const VALORES_PADRAO = {
  dailyValue: 78.00,
  hourlyRate: 8.10,
};

export const ADICIONAL_NOTURNO = 0.20; // 20%
export const TAXA_DESCONTO = 0.11;     // 11%
export const HORAS_EXTRA_SEMANA = 2.2;
export const HORAS_FIM_DE_SEMANA = 7.5;

export const DIA_VAZIO = { worked: false, overtime: false, weekendWork: false, notes: '' };

export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export const ehFimDeSemana = (data) => data.getDay() === 0 || data.getDay() === 6;

// Chave de cada dia no banco (formato AAAA-MM-DD). Não mudar: os dados salvos usam esse formato.
export const chaveDoDia = (data) => data.toISOString().split('T')[0];

export function diasDoMes(ano, mes) {
  const data = new Date(ano, mes, 1);
  const dias = [];
  while (data.getMonth() === mes) {
    dias.push(new Date(data));
    data.setDate(data.getDate() + 1);
  }
  return dias;
}

export function valorDoDia(data, registro, valores) {
  if (!registro) return 0;
  const diaSemana = data.getDay();
  const sabado = diaSemana === 6;
  const domingo = diaSemana === 0;
  const hora = valores.hourlyRate;
  let total = 0;

  if (registro.weekendWork && (sabado || domingo)) {
    const horasNoturnas = 1.5;
    const adicionalNoturno = horasNoturnas * hora * 2.0 * ADICIONAL_NOTURNO;
    if (sabado) {
      total += 2 * hora * 1.5 + 2 * hora * 1.6 + 3.5 * hora * 2.0 + adicionalNoturno;
    } else {
      total += 7.5 * hora * 2.0 + adicionalNoturno;
    }
  }

  if (!sabado && !domingo) {
    if (registro.worked) total += valores.dailyValue;
    if (registro.overtime) {
      const extra = HORAS_EXTRA_SEMANA * hora * 1.5; // 50%
      total += extra + extra * ADICIONAL_NOTURNO;
    }
  }
  return total;
}

export function valorSoDaExtra(data, registro, valores) {
  if (!registro) return 0;
  const total = valorDoDia(data, registro, valores);
  if (!registro.weekendWork && registro.worked) {
    return Math.max(0, total - valores.dailyValue);
  }
  return total;
}

export function horasExtras(data, registro) {
  if (!registro) return 0;
  const fds = ehFimDeSemana(data);
  if (fds && registro.weekendWork) return HORAS_FIM_DE_SEMANA;
  if (!fds && registro.overtime) return HORAS_EXTRA_SEMANA;
  return 0;
}

export function resumoDoMes(dias, registros, valores) {
  const resumo = dias.reduce((acc, dia) => {
    const registro = registros[chaveDoDia(dia)];
    if (registro?.worked) acc.diasNormais++;
    if (registro?.overtime) acc.diasExtra++;
    if (registro?.weekendWork) acc.fimDeSemana++;
    acc.bruto += valorDoDia(dia, registro, valores);
    acc.horasExtras += horasExtras(dia, registro);
    acc.valorExtras += valorSoDaExtra(dia, registro, valores);
    return acc;
  }, { diasNormais: 0, diasExtra: 0, fimDeSemana: 0, bruto: 0, horasExtras: 0, valorExtras: 0 });

  resumo.desconto = resumo.bruto * TAXA_DESCONTO;
  resumo.liquido = resumo.bruto - resumo.desconto;
  return resumo;
}

export const moeda = (valor) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const horas = (valor) =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

// Aceita "78,50" ou "78.50".
export const lerNumero = (texto) => parseFloat(String(texto).replace(',', '.'));
