import React from 'react';
import styles from './Spinner.module.css';

export function Spinner({ size = 16, onDark = false }) {
  return <span className={`${styles.spinner} ${onDark ? styles.onDark : ''}`} style={{ width: size, height: size }} aria-hidden="true" />;
}

/** Block loader with optional message (page / section level). */
export default function Loader({ message = 'Loading...' }) {
  return (
    <div className={styles.center} role="status">
      <Spinner size={32} />
      {message && <span>{message}</span>}
    </div>
  );
}
