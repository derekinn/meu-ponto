import { HORAS_EXTRA_SEMANA } from './constantes';
import { chaveDoMes } from './datas';

// Hora noturna (22:00 às 05:00) é "reduzida": cada 52 min 30 s contam como 1 hora.
const horasNoturnas = (minutosNoRelogio) => minutosNoRelogio / 52.5;

export const TURNOS = {
  diurno: {
    nome: 'Diurno',
    horario: '07:12 às 17:00',
    horasNoturnasDoDia: 0,
    extra: {
      rotulo: 'Até 20h',
      horario: '16:00 às 20:00',
      horas: HORAS_EXTRA_SEMANA, // 16:00 às 20:00
      noturna: false,
    },
  },
  noturno: {
    nome: 'Noturno',
    horario: '17:00 às 02:23',
    // Intervalo antes das 22:00, então tudo de 22:00 a 02:23 (4h23) é noturno.
    horasNoturnasDoDia: horasNoturnas(4 * 60 + 23),
    extra: {
      rotulo: 'Até 05h53',
      horario: '02:23 às 05:53',
      horas: HORAS_EXTRA_SEMANA, // 4 horas reduzidas a partir das 02:23, todas noturnas
      noturna: true,
    },
  },
};

export const TURNO_PADRAO = 'diurno';

// O turno de um mês: o escolhido para aquele mês, ou o último escolhido.
export const turnoDoMes = (data, valores) =>
  valores.shiftByMonth?.[chaveDoMes(data)] || valores.shift || TURNO_PADRAO;
