import { useCallback, useEffect, useState } from 'react';
import { aplicarTemaApp, carregarTemaApp, salvarTemaApp, type TemaApp } from '../../../core/temaApp';

/** Tema visual do app (grafite escuro/claro) — lido uma vez ao montar,
 * gravado a cada troca (mesmo padrão de `useHouseRules`). Também
 * aplica o atributo `data-tema` no `<html>` a cada troca — `App.tsx`
 * já aplica a preferência salva ao montar, pra telas fora da Ficha
 * (onde fica o switch) respeitarem também. */
export function useTemaApp() {
  const [tema, setTema] = useState<TemaApp>(() => carregarTemaApp());

  useEffect(() => {
    aplicarTemaApp(tema);
  }, [tema]);

  const alternar = useCallback(() => {
    setTema((atual) => {
      const proximo: TemaApp = atual === 'escuro' ? 'claro' : 'escuro';
      salvarTemaApp(proximo);
      return proximo;
    });
  }, []);

  return { tema, alternar };
}
