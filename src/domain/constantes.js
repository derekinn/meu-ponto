// Constantes das regras de cálculo do ponto.
// Hora = salário ÷ 200 h. Dia normal = 8 h (07:00 às 16:00 menos 1 h de intervalo).
// O valor do dia é só o salário das horas: sem DSR, 13º e férias.

export const SALARIO_PADRAO = 1890.00;
export const HORAS_NO_MES = 200;
export const HORAS_DIA_NORMAL = 8;

export const ADICIONAL_NOTURNO = 0.20; // 20%
// Extras de dia de semana: as 2 primeiras horas com 50% e as 2 últimas com 60%.
export const FAIXAS_EXTRA = [{ horas: 2, adicional: 0.50 }, { horas: 2, adicional: 0.60 }];
export const HORAS_EXTRA_SEMANA = FAIXAS_EXTRA.reduce((soma, faixa) => soma + faixa.horas, 0);

// Sábado, domingo e feriado: 100% de adicional (feriado = dia de semana marcado como "holiday").
export const ADICIONAL_FIM_DE_SEMANA = 1.00;
export const HORAS_FIM_DE_SEMANA = 7.5; // no turno da noite: 16:00 às 00:00

// Mesmo limite das regras do Firestore (firestore.rules).
export const SALARIO_MAXIMO = 100000;
export const salarioValido = (valor) => valor > 0 && valor < SALARIO_MAXIMO;

export const DIA_VAZIO = { worked: false, overtime: false, weekendWork: false, holiday: false, notes: '' };

export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
