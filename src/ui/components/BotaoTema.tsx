interface BotaoTemaProps {
  claro: boolean;
  onAlternar: () => void;
}

/** Atalho de tema claro/escuro no topo, ao lado do perfil. O ícone mostra pra onde o toque leva. */
export default function BotaoTema({ claro, onAlternar }: BotaoTemaProps) {
  const rotulo = claro ? 'Usar tema escuro' : 'Usar tema claro';
  return (
    <button type="button" className="botao-tema" onClick={onAlternar} title={rotulo} aria-label={rotulo}>
      {claro ? '🌙' : '☀️'}
    </button>
  );
}
