import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import styles from './Toast.module.css';

const ToastContext = createContext(null);

/**
 * One toast for all Quality-Process submodules (replaces legacy showToast / showCustomToast).
 * Mount <ToastProvider> once, in QualityProcessRoutes, not in the global App.
 */
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => setItems((prev) => prev.filter((t) => t.id !== id)), []);

  const show = useCallback(
    (message, type = 'info', duration = 4000) => {
      idRef.current += 1;
      const id = idRef.current;
      setItems((prev) => [...prev, { id, message, type }]);
      if (duration > 0) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      show,
      dismiss,
      success: (m, d) => show(m, 'success', d),
      error: (m, d) => show(m, 'error', d ?? 6000),
      warning: (m, d) => show(m, 'warning', d),
      info: (m, d) => show(m, 'info', d),
    }),
    [show, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.stack} aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`${styles.toast} ${styles[t.type] || ''}`} role="status">
            <span className={styles.msg}>{t.message}</span>
            <button type="button" className={styles.close} onClick={() => dismiss(t.id)} aria-label="Dismiss">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within Quality-Process ToastProvider');
  return ctx;
};
