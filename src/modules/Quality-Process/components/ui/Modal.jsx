import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import styles from './Modal.module.css';
import { createPortal } from 'react-dom';

/** size: sm | md | lg | xl */
export default function Modal({ isOpen, onClose, title, children, footerActions, size = 'md', closeOnOverlay = true, closeOnEsc = true }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !closeOnEsc) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeOnEsc, onClose]);

  if (!isOpen) return null;

    return createPortal(
    <div className={styles.overlay} onClick={closeOnOverlay ? onClose : undefined}>
      <div className={`${styles.dialog} ${styles[size] || styles.md}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footerActions && <div className={styles.footer}>{footerActions}</div>}
      </div>
    </div>,
    document.body
  );
}
