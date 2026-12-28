import { Fragment, type ReactNode } from 'react';
import type { Arma } from '../../data/rulesets/dnd2024/armas';
import { agruparArmasPorAlcance, maosDaArma } from '../../core/maosDaArma';
import styles from './ListaDeArmas.module.css';

/** Selo de quantas mãos a arma usa: 1H (claro), 2H (escuro) ou os dois lados (Versátil). */
export function SeloMaos({ arma }: { arma: Arma }) {
  const maos = maosDaArma(arma);
  const texto = maos === '1' ? '1 mão' : maos === '2' ? '2 mãos' : '1 ou 2 mãos';
  return (
    <span className={styles.selo} role="img" aria-label={texto} title={texto}>
      {maos !== '2' && <span className={styles.uma}>{maos === '1' ? '1H' : '1'}</span>}
      {maos !== '1' && <span className={styles.duas}>2H</span>}
    </span>
  );
}

/** Conteúdo à esquerda, selo alinhado à direita. */
export function LinhaComMaos({ arma, children }: { arma: Arma; children: ReactNode }) {
  return (
    <div className={styles.linha}>
      <div>{children}</div>
      <SeloMaos arma={arma} />
    </div>
  );
}

/** Toda lista de escolha de arma: separada em Corpo a corpo e Longa distância, com a legenda do selo no topo. */
export default function ListaDeArmas({ armas, renderArma }: { armas: Arma[]; renderArma: (arma: Arma) => ReactNode }) {
  return (
    <>
      <div className={styles.legenda}>1H = uma mão, 2H = duas mãos, 1 e 2H = você escolhe.</div>
      {agruparArmasPorAlcance(armas).map((grupo) => (
        <div key={grupo.id}>
          <div className="section-title">{grupo.titulo}</div>
          {grupo.armas.map((arma) => (
            <Fragment key={arma.id}>{renderArma(arma)}</Fragment>
          ))}
        </div>
      ))}
    </>
  );
}
