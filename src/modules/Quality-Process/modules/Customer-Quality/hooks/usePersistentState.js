import { useCallback, useState } from 'react';

/**
 * useState that is also kept in sessionStorage (survives navigating to another page and back, and a refresh;
 * is cleared when the browser tab is closed). Saved values are merged over initialValue so new fields keep working.
 */
export default function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = sessionStorage.getItem(key);
      return saved ? { ...initialValue, ...JSON.parse(saved) } : initialValue;
    } catch {
      return initialValue;
    }
  });

  const update = useCallback(
    (next) => {
      setValue(next);
      try {
        sessionStorage.setItem(key, JSON.stringify(next));
      } catch {
        // storage blocked or full: the value simply stays in memory only
      }
    },
    [key]
  );

  return [value, update];
}