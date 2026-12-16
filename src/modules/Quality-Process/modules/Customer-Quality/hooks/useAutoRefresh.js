import { useEffect, useRef } from 'react';

const MIN_GAP_MS = 2000; // focus and visibilitychange often fire together

/**
 * Calls refresh() every intervalMs while the browser tab is visible, and again when the user comes back to the tab.
 * Pass enabled=false to pause it (a hidden 8D tab, or while a save is running). Turning it back on refreshes once.
 */
export default function useAutoRefresh(refresh, { intervalMs = 15000, enabled = true } = {}) {
  const latest = useRef(refresh);
  const lastRun = useRef(0);
  const wasEnabled = useRef(enabled);

  useEffect(() => {
    latest.current = refresh;
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const tick = () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastRun.current < MIN_GAP_MS) return;
      lastRun.current = Date.now();
      latest.current();
    };
    if (!wasEnabled.current) tick(); // coming back to this tab: show the newest data straight away
    const timer = setInterval(tick, intervalMs);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [enabled, intervalMs]);

  useEffect(() => {
    wasEnabled.current = enabled;
  }, [enabled]);
}