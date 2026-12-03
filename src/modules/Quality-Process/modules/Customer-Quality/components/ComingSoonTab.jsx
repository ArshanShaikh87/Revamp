import React from 'react';
import { Panel } from '../../../components/ui';
import styles from './CustomerQualityTabs.module.css';

/** Placeholder for legacy tabs that are not migrated yet (Loc Auth, dashboards, PPT report). */
export default function ComingSoonTab({ title }) {
  return (
    <Panel title={title}>
      <p className={styles.muted}>This tab is not migrated yet. It is planned as a separate step.</p>
    </Panel>
  );
}