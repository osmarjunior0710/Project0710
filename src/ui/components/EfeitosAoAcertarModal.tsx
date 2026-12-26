import { Fragment, useState } from 'react';
import { corDoRecursoDaClasse } from '../../core/corRecursoClasse';
import { alternarEfeito, dadosRestantes, marcadosDeInicio, motivoBloqueio, type EfeitoAoAcertar } from '../../core/efeitosAoAcertar';
import styles from './TrocarArmaMaestria.module.css';

interface EfeitosAoAcertarModalProps {
  efeitos: EfeitoAoAcertar[];
  /** Pontos de Foco que ainda sobram — bloqueia marcar mais efeitos do que o Foco paga. */
  focoRestante: number;
  onConfirmar: (idsMarcados: string[]) => void;
}

const ESTILO_TAG = {
  display: 'inline-block',
  marginLeft: 6,
  padding: '0 6px',
  border: '1px solid var(--accent)',
  borderRadius: 999,
  fontSize: 10,
  fontWeight: 'normal',
  color: 'var(--accent-texto)',
  verticalAlign: 'middle',
} as const;

/** Lista "ao acertar" (checkbox on/off, 0..N), aberta logo depois do d20 acertar quando há algum efeito
 * elegível. Cada linha tem a tag de origem (Monge, Talento, Espécie...). Não fecha tocando fora: é uma
 * decisão que o jogador precisa ver (`CONVENCOES-UI.md`). Confirmar com nada marcado só segue o dano normal. */
export default function EfeitosAoAcertarModal({ efeitos, focoRestante, onConfirmar }: EfeitosAoAcertarModalProps) {
  const [marcados, setMarcados] = useState<ReadonlySet<string>>(() => marcadosDeInicio(efeitos));

  const visiveis = efeitos.filter((e) => !e.dependeDe || marcados.has(e.dependeDe));

  return (
    <div className={styles.overlay} style={{ zIndex: 120 }}>
      <div className={styles.card}>
        <div className={styles.title}>Efeitos ao acertar</div>
        <div style={{ fontSize: 11, color: 'var(--text-dim)', marginBottom: 8 }}>
          Marque os que quer usar neste acerto (pode ser nenhum).
        </div>
        {visiveis.map((efeito, i) => {
          const marcado = marcados.has(efeito.id);
          const motivo = motivoBloqueio(efeito, efeitos, marcados, focoRestante);
          const principal = efeito.dependeDe ? efeitos.find((e) => e.id === efeito.dependeDe) : undefined;
          const restam = efeito.dados && marcado ? dadosRestantes(efeito, efeitos, marcados) : null;
          const limite = principal?.dados?.limiteDependentes ?? 0;
          const cor = efeito.classe ? corDoRecursoDaClasse(efeito.classe) : null;
          return (
            <Fragment key={efeito.id}>
            {principal && visiveis[i - 1]?.id === principal.id && (
              <div style={{ fontSize: 12, margin: '4px 0 6px 14px' }}>
                Trocar dados do Ataque Furtivo por {limite === 1 ? '1 efeito' : `até ${limite} efeitos`} (opcional):
              </div>
            )}
            <div
              className={`opt-card ${marcado ? 'selected' : ''}`}
              style={{ opacity: motivo ? 0.5 : undefined, marginLeft: principal ? 14 : undefined }}
              onClick={() => setMarcados((atual) => alternarEfeito(efeito, efeitos, atual, focoRestante))}
            >
              <div className="opt-card-name">
                {marcado ? '☑' : '☐'} {efeito.nome}
                {restam !== null && restam !== efeito.dados!.quantidade && <strong> → {restam}d{efeito.dados!.lados}</strong>}
                <span
                  style={
                    cor
                      ? { ...ESTILO_TAG, background: cor.hex, borderColor: cor.hex, color: '#1c1c1e' }
                      : ESTILO_TAG
                  }
                >{principal ? `−${efeito.custoDados}d${principal.dados?.lados}` : efeito.origem}</span>
              </div>
              <div className="opt-card-desc">
                {motivo && (efeito.bloqueio || principal) ? motivo : efeito.descricao}
                {efeito.custoFoco ? ` Custo: ${efeito.custoFoco} Ponto de Foco.` : ''}
                {motivo && !efeito.bloqueio && !principal ? ` (${motivo})` : ''}
              </div>
            </div>
            </Fragment>
          );
        })}
        {/* Fixo no rodapé: com muitos efeitos a lista rola, e o botão não pode sumir. */}
        <div
          style={{
            position: 'sticky',
            bottom: 'calc(-1 * var(--space-5))',
            margin: '0 calc(-1 * var(--space-5)) calc(-1 * var(--space-5))',
            padding: '10px var(--space-5) var(--space-5)',
            background: 'var(--panel)',
          }}
        >
          <div
            className="btn btn-primary"
            style={{ textAlign: 'center' }}
            onClick={() => onConfirmar(efeitos.filter((e) => marcados.has(e.id)).map((e) => e.id))}
          >
            {marcados.size === 0 ? 'Rolar dano sem efeitos' : `Rolar dano (${marcados.size} efeito${marcados.size > 1 ? 's' : ''})`}
          </div>
        </div>
      </div>
    </div>
  );
}
