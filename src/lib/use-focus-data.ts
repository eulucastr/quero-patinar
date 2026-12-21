import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

type State<T> = { data: T | null; failed: boolean; loader: (() => Promise<T>) | null };

/** Carrega os dados sempre que a tela volta a aparecer. `loader` precisa vir de useCallback. */
export function useFocusData<T>(loader: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ data: null, failed: false, loader: null });
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loader().then(
        (data) => active && setState({ data, failed: false, loader }),
        () => active && setState({ data: null, failed: true, loader }),
      );
      return () => {
        active = false;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loader, attempt]),
  );

  // Resultado de uma busca anterior não vale para a atual.
  const current = state.loader === loader;
  return {
    data: current ? state.data : null,
    failed: current && state.failed,
    reload: () => setAttempt((value) => value + 1),
  };
}
