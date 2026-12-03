import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Generic "run a request, keep rows / loading / error" hook. A new run cancels the previous one.
 * loader(args, signal) must return an array.
 */
export default function useAsyncList(loader, errorMessage) {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const active = useRef(null);

  useEffect(() => () => active.current?.abort(), []);

  const run = useCallback(
    async (args) => {
      active.current?.abort();
      const controller = new AbortController();
      active.current = controller;
      setIsLoading(true);
      setError('');
      try {
        setRows(await loader(args, controller.signal));
        setHasLoaded(true);
      } catch (e) {
        if (e.name === 'AbortError') return;
        setRows([]);
        setError(errorMessage);
      } finally {
        if (active.current === controller) setIsLoading(false);
      }
    },
    [loader, errorMessage]
  );

  return { rows, isLoading, error, hasLoaded, run };
}