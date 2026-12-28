// Talento Confiável (Ladino, nível 7): em teste com proficiência em perícia, d20 de 9 ou menos conta como 10. Sempre
// vantajoso, então o app aplica sozinho. [codeimplementation]

/** O d20 que vale: o maior com Vantagem, o menor com Desvantagem, ou o único rolado. */
export function d20Usado(dado1: number, dado2: number | null, vantagem: 'vantagem' | 'desvantagem' | null | undefined): number {
  if (dado2 === null || !vantagem) return dado1;
  return vantagem === 'vantagem' ? Math.max(dado1, dado2) : Math.min(dado1, dado2);
}

export function d20ComTalentoConfiavel(d20: number, ativo: boolean | undefined): number {
  return ativo ? Math.max(10, d20) : d20;
}
