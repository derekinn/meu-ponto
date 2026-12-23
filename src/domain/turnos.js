import { HORAS_EXTRA_SEMANA } from './constantes';
import { chaveDoMes } from './datas';

// Hora noturna (22:00 às 05:00) é "reduzida": cada 52 min 30 s contam como 1 hora.
const horasNoturnas = (minutosNoRelogio) => minutosNoRelogio / 52.5;

export const TURNOS = {
  diurno: {
    nome: 'Diurno',
    horario: '07:00 às 16:00',
    horasNoturnasDoDia: 0,
    extra: {
      ativa: true, // false desativa o botão (dias já marcados continuam valendo)
      rotulo: 'Até 20h',
      horario: '16:00 às 20:00',
      horas: HORAS_EXTRA_SEMANA, // 16:00 às 20:00
      noturna: false,
    },
  },
  noturno: {
    nome: 'Noturno',
    horario: '16:30 às 01:18',
    // Intervalo antes das 22:00, então tudo de 22:00 a 01:18 (3h18) é noturno.
    horasNoturnasDoDia: horasNoturnas(3 * 60 + 18),
    extra: {
      ativa: false, // sem hora extra noturna em dia de semana desde dez/2026
      rotulo: 'Até 05h',
      horario: '01:18 às 05:00',
      horas: HORAS_EXTRA_SEMANA, // paga 4 horas, todas noturnas (quem faz a extra trabalha das 16:30 às 05:00)
      noturna: true,
    },
  },
};

export const TURNO_PADRAO = 'diurno';

// O turno de um mês: o escolhido para aquele mês, ou o último escolhido.
export const turnoDoMes = (data, valores) =>
  valores.shiftByMonth?.[chaveDoMes(data)] || valores.shift || TURNO_PADRAO;
