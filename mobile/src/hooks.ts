import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Loaded } from './session.tsx';

/** Loads again when the person comes back to a screen (not on the first visit: that load is already running). */
export function useRefresh(...loads: Loaded<any>[]) {
  const seen = useRef(false);
  const ref = useRef(loads);
  ref.current = loads;
  useFocusEffect(
    useCallback(() => {
      if (seen.current) for (const l of ref.current) void l.reload();
      seen.current = true;
    }, []),
  );
}
