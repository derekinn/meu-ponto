// Constantes das regras de cálculo do ponto.
// Hora = salário ÷ 220 h. Dia normal = 8,8 h (07:12 às 17:00 menos 1 h de intervalo).
// O valor do dia é só o salário das horas: sem DSR, 13º e férias.

export const SALARIO_PADRAO = 1890.00;
export const HORAS_NO_MES = 220;
export const HORAS_DIA_NORMAL = 8.8;

export const ADICIONAL_NOTURNO = 0.20; // 20%
export const ADICIONAL_EXTRA = 0.50;   // hora extra com 50%
export const HORAS_FIM_DE_SEMANA = 7.5;

// Mesmo limite das regras do Firestore (firestore.rules).
export const SALARIO_MAXIMO = 100000;
export const salarioValido = (valor) => valor > 0 && valor < SALARIO_MAXIMO;

export const DIA_VAZIO = { worked: false, overtime: false, weekendWork: false, notes: '' };

export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
