import React from 'react';
import styles from './StatusBadge.module.css';

/**
 * tone: success | warning | danger | info | neutral
 * Or pass value + map ({ Pending: 'warning', Closed: 'success' }) to resolve the tone.
 */
export default function StatusBadge({ children, tone = 'neutral', value, map }) {
  const resolved = map && value !== undefined ? map[value] || 'neutral' : tone;
  return <span className={`${styles.badge} ${styles[resolved] || styles.neutral}`}>{children ?? value}</span>;
}
