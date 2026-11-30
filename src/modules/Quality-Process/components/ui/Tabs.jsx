import React, { useState } from 'react';
import styles from './Tabs.module.css';

/**
 * tabs: [{ key, label, icon?, disabled?, content? }]
 * Controlled (activeKey + onChange) or uncontrolled (defaultKey).
 * onBeforeChange(nextKey, currentKey) returning false blocks the switch (8D step validation gating).
 */
export default function Tabs({ tabs = [], activeKey, defaultKey, onChange, onBeforeChange, keepMounted = false }) {
  const [inner, setInner] = useState(defaultKey ?? tabs[0]?.key);
  const current = activeKey ?? inner;

  const select = (key) => {
    if (key === current) return;
    if (onBeforeChange && onBeforeChange(key, current) === false) return;
    if (activeKey === undefined) setInner(key);
    onChange?.(key);
  };

  return (
    <div>
      <div className={styles.list} role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === current}
            disabled={t.disabled}
            className={`${styles.tab} ${t.key === current ? styles.active : ''}`}
            onClick={() => select(t.key)}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) =>
        t.content !== undefined && (keepMounted || t.key === current) ? (
          <div key={t.key} role="tabpanel" className={styles.panel} hidden={t.key !== current}>
            {t.content}
          </div>
        ) : null
      )}
    </div>
  );
}
