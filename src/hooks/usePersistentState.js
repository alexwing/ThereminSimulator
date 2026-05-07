import { useEffect, useRef, useState } from 'react';

/**
 * useState backed by localStorage. The value is JSON-serialized.
 * Reads only on mount; subsequent writes propagate back to storage.
 */
export function usePersistentState(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return defaultValue;
      const parsed = JSON.parse(raw);
      // Shallow-merge with defaults so newly added settings get sensible values.
      if (
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        defaultValue &&
        typeof defaultValue === 'object' &&
        !Array.isArray(defaultValue)
      ) {
        return { ...defaultValue, ...parsed };
      }
      return parsed;
    } catch {
      return defaultValue;
    }
  });

  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be full or disabled — silently ignore.
    }
  }, [key, value]);

  return [value, setValue];
}
