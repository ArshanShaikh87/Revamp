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
  async (args, { silent = false } = {}) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    if (!silent) {
      setIsLoading(true);
      setError('');
    }
    try {
      setRows(await loader(args, controller.signal));
      setHasLoaded(true);
    } catch (e) {
      if (e.name === 'AbortError' || silent) return; // a failed background refresh keeps what is on screen
      setRows([]);
      setError(errorMessage);
    } finally {
      if (!silent && active.current === controller) setIsLoading(false);
    }
  },
  [loader, errorMessage]
);

  return { rows, isLoading, error, hasLoaded, run };
}