import { useState } from 'react';
import styles from '../../components/TrocarArmaMaestria.module.css';
import { danoComEsquivaSobrenatural } from '../../../core/ladino';

interface EsquivaSobrenaturalModalProps {
  cor: string;
  /** Recebe o dano original e o que sobra depois da Esquiva. Só aqui a Reação é gasta. */
  onConfirmar: (danoOriginal: number, danoSofrido: number) => void;
  onFechar: () => void;
}

/** Esquiva Sobrenatural (Ladino 5): digita o dano do ataque, o app mostra e desconta só a metade. Cancelar não gasta a Reação. */
export default function EsquivaSobrenaturalModal({ cor, onConfirmar, onFechar }: EsquivaSobrenaturalModalProps) {
  const [texto, setTexto] = useState('');
  const dano = Number.parseInt(texto, 10);
  const valido = Number.isFinite(dano) && dano > 0;
  const sofrido = danoComEsquivaSobrenatural(dano);

  return (
    <div className={styles.overlay} onClick={onFechar}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <div className={styles.title}>🌀 Esquiva Sobrenatural</div>
        <div style={{ fontSize: 13, margin: '6px 0 10px' }}>
          Um inimigo que você vê acertou um ataque em você? Digite o dano inteiro. O app tira dos seus PV só a metade, então não desconte
          nada antes.
        </div>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          autoFocus
          aria-label="Dano do ataque"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Dano do ataque"
          style={{
            width: '100%',
            boxSizing: 'border-box',
            fontSize: 22,
            padding: 'var(--space-3)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--shape-sm)',
            textAlign: 'center',
            marginBottom: 'var(--space-3)',
            background: 'var(--panel)',
            color: 'var(--text)',
          }}
        />
        <button
          type="button"
          disabled={!valido}
          onClick={() => onConfirmar(dano, sofrido)}
          style={{
            width: '100%',
            minHeight: 48,
            border: 'none',
            borderRadius: 'var(--shape-sm)',
            background: cor,
            color: '#1a1a1a',
            fontWeight: 'bold',
            fontSize: 14,
            opacity: valido ? 1 : 0.4,
          }}
        >
          {valido ? `Usar Reação: ${dano} → ${sofrido} de dano` : 'Usar Reação'}
        </button>
        <div className={styles.close} onClick={onFechar}>
          cancelar (não gasta a Reação)
        </div>
      </div>
    </div>
  );
}
