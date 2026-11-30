import React from 'react';
import styles from './Panel.module.css';

/**
 * Content panel (replaces Bootstrap 3 "panel"). Named Panel so it does not clash with
 * Quality-Process/components/Card.jsx (home-page tile). variant: navy | light
 */
export default function Panel({ title, actions, children, variant = 'navy', flush = false, className = '' }) {
  return (
    <section className={[styles.panel, variant === 'light' && styles.light, flush && styles.flush, className].filter(Boolean).join(' ')}>
      {(title || actions) && (
        <header className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          {actions && <div>{actions}</div>}
        </header>
      )}
      <div className={styles.body}>{children}</div>
    </section>
  );
}
