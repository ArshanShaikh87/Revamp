import React from 'react';
import { Panel } from '../../../../components/ui';
import { NOTIFICATION_DETAIL_FIELDS } from '../../constants/detailFields';
import styles from './approval.module.css';

/** Header table of the approval page (legacy #tbl_8d_noti). */
export default function NotificationSummary({ detail }) {
  return (
    <Panel title={`Notification ${detail.s_ncp_no ?? ''}`}>
      <dl className={styles.summary}>
        {NOTIFICATION_DETAIL_FIELDS.map(([label, getValue]) => (
          <div key={label}>
            <dt className={styles.summaryLabel}>{label}</dt>
            <dd className={styles.summaryValue}>{getValue(detail) || '--'}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}