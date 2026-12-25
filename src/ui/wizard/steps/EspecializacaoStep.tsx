import { classes } from '../../../data/rulesets/dnd2024/classes';
import { bonusProficiencia, periciasProficientes } from '../../../core/calculoPersonagem';
import { quantidadeEspecialistaNaCriacao } from '../../../core/levelUp';
import type { StepProps } from './StepProps';

/** Especialização na criação (Ladino nível 1). Vem depois de Origem e Espécie porque a perícia pode ter vindo delas. */
export default function EspecializacaoStep({ selection, update }: StepProps) {
  const classe = classes.find((c) => c.nome === selection.classe);
  const maximo = quantidadeEspecialistaNaCriacao(classe);
  const opcoes = periciasProficientes(selection);
  const escolhidas = (selection.periciasEspecialistaEscolhidas ?? []).filter((p) => opcoes.includes(p));
  const bonus = classe ? bonusProficiencia(classe, 1) : 2;

  function alternar(nome: string) {
    if (escolhidas.includes(nome)) update({ periciasEspecialistaEscolhidas: escolhidas.filter((p) => p !== nome) });
    else if (escolhidas.length < maximo) update({ periciasEspecialistaEscolhidas: [...escolhidas, nome] });
  }

  return (
    <>
      <div className="section-title">
        Especialização — escolha {maximo} ({escolhidas.length}/{maximo})
      </div>
      <div className="label" style={{ marginBottom: 8 }}>
        Nessas perícias o seu Bônus de Proficiência conta em dobro (+{bonus * 2} em vez de +{bonus}). Só entram as que você já tem.
        O livro recomenda Furtividade e Prestidigitação.
      </div>
      {opcoes.map((nome) => (
        <div key={nome} className="check-row" onClick={() => alternar(nome)}>
          <div className={`check-box ${escolhidas.includes(nome) ? 'checked' : ''}`} />
          <span className="check-label">{nome}</span>
        </div>
      ))}
    </>
  );
}
