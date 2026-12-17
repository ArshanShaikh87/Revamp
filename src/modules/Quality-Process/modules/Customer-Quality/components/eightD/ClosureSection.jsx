import React from 'react';
import styles from './ProblemClosureTab.module.css';

/** A titled block of the closure page: a heading line, an optional hint, and the content. */
export default function ClosureSection({ title, hint, children }) {
  return (
    <section className={styles.section}>
      <header className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        {hint && <p className={styles.sectionHint}>{hint}</p>}
      </header>
      {children}
    </section>
  );
}