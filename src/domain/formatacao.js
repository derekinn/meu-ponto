// Formatação e leitura de números no padrão brasileiro.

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
