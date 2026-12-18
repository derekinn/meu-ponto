// Funções de data usadas pelo ponto.

export const ehFimDeSemana = (data) => data.getDay() === 0 || data.getDay() === 6;

// Chave de cada dia no banco (formato AAAA-MM-DD). Não mudar: os dados salvos usam esse formato.
export const chaveDoDia = (data) => data.toISOString().split('T')[0];

// Chave do mês (AAAA-MM), usada para guardar o turno de cada mês.
export const chaveDoMes = (data) => `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;

export function diasDoMes(ano, mes) {
  const data = new Date(ano, mes, 1);
  const dias = [];
  while (data.getMonth() === mes) {
    dias.push(new Date(data));
    data.setDate(data.getDate() + 1);
  }
  return dias;
}
