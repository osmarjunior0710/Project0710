import { propriedadesArma } from '../data/rulesets/dnd2024/propriedadesArma';

export interface PropriedadeListada {
  texto: string;
  descricao: string | null;
}

/** Separa "Arremesso (Alcance 6/18), Leve" em itens, sem quebrar nas vírgulas de dentro dos parênteses, e junta o
 * texto da regra de cada um. Texto vazio ou "—" não tem propriedade. */
export function listarPropriedadesArma(propriedades: string): PropriedadeListada[] {
  return propriedades
    .split(/,(?![^()]*\))/)
    .map((texto) => texto.trim())
    .filter((texto) => texto !== '' && texto !== '—')
    .map((texto) => ({ texto, descricao: propriedadesArma[texto.replace(/\s*\(.*$/, '')] ?? null }));
}
