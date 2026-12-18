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
