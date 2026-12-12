// Regras de cálculo do ponto.
// Hora = salário ÷ 220 h. Dia normal = 8,8 h (07:12 às 17:00 menos 1 h de intervalo).
// O valor do dia é só o salário das horas: sem DSR, 13º e férias.

export const SALARIO_PADRAO = 1890.00;
export const HORAS_NO_MES = 220;
export const HORAS_DIA_NORMAL = 8.8;

export const ADICIONAL_NOTURNO = 0.20; // 20%
export const ADICIONAL_EXTRA = 0.50;   // hora extra com 50%
export const HORAS_FIM_DE_SEMANA = 7.5;

// Hora noturna (22:00 às 05:00) é "reduzida": cada 52 min 30 s contam como 1 hora.
const horasNoturnas = (minutosNoRelogio) => minutosNoRelogio / 52.5;

export const TURNOS = {
  diurno: {
    nome: 'Diurno',
    horario: '07:12 às 17:00',
    horasNoturnasDoDia: 0,
    extra: {
      rotulo: 'Até 20h',
      horario: '17:00 às 20:00',
      horas: 3,       // 17:00 às 20:00
      noturna: false,
    },
  },
  noturno: {
    nome: 'Noturno',
    horario: '17:00 às 02:23',
    // Intervalo antes das 22:00, então tudo de 22:00 a 02:23 (4h23) é noturno.
    horasNoturnasDoDia: horasNoturnas(4 * 60 + 23),
    extra: {
      rotulo: 'Até 05h',
      horario: '02:23 às 05:00',
      horas: horasNoturnas(2 * 60 + 37), // 02:23 às 05:00, toda noturna
      noturna: true,
    },
  },
};

export const TURNO_PADRAO = 'diurno';

// Tabela do INSS do empregado (progressiva): [até quanto vai a faixa, alíquota].
// Todo ano muda: copiar a linha do ano anterior e trocar pelos valores novos da portaria.
// Ano sem tabela usa a do ano mais recente antes dele.
export const TABELAS_INSS = {
  2025: [[1518.00, 0.075], [2793.88, 0.09], [4190.83, 0.12], [8157.41, 0.14]],
  2026: [[1621.00, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]],
};

function tabelaInss(ano) {
  const anos = Object.keys(TABELAS_INSS).map(Number).sort((a, b) => a - b);
  const escolhido = anos.filter((a) => a <= ano).pop() ?? anos[0];
  return TABELAS_INSS[escolhido];
}

// Cada alíquota vale só para a parte do valor que cai na faixa dela (acima do teto não desconta mais).
export function calcularInss(bruto, ano) {
  let inicioFaixa = 0;
  let total = 0;
  for (const [fimFaixa, aliquota] of tabelaInss(ano)) {
    if (bruto <= inicioFaixa) break;
    total += (Math.min(bruto, fimFaixa) - inicioFaixa) * aliquota;
    inicioFaixa = fimFaixa;
  }
  return Math.round(total * 100) / 100;
}

export const DIA_VAZIO = { worked: false, overtime: false, weekendWork: false, notes: '' };

export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export const ehFimDeSemana = (data) => data.getDay() === 0 || data.getDay() === 6;

// Chave de cada dia no banco (formato AAAA-MM-DD). Não mudar: os dados salvos usam esse formato.
export const chaveDoDia = (data) => data.toISOString().split('T')[0];

// Chave do mês (AAAA-MM), usada para guardar o turno de cada mês.
export const chaveDoMes = (data) => `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;

// O turno de um mês: o escolhido para aquele mês, ou o último escolhido.
export const turnoDoMes = (data, valores) =>
  valores.shiftByMonth?.[chaveDoMes(data)] || valores.shift || TURNO_PADRAO;

export const valorDaHora = (valores) => (valores.salary || SALARIO_PADRAO) / HORAS_NO_MES;

export function diasDoMes(ano, mes) {
  const data = new Date(ano, mes, 1);
  const dias = [];
  while (data.getMonth() === mes) {
    dias.push(new Date(data));
    data.setDate(data.getDate() + 1);
  }
  return dias;
}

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

export const moeda = (valor) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const horas = (valor) =>
  valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

// Aceita "1890,00", "1.890,00" ou "1890.00".
export function lerNumero(texto) {
  let t = String(texto).trim();
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  return parseFloat(t);
}
