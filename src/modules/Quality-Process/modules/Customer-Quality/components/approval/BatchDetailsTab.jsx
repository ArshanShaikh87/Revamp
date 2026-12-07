import React from 'react';
import BatchSelectionSection from './BatchSelectionSection';
import ExtraBatchSection from './ExtraBatchSection';
import styles from './batch.module.css';

/** Tab "Batch Details" of the approval page. Batches are looked up by the notification's delivery number. */
export default function BatchDetailsTab({ deliveryNo }) {
  if (!deliveryNo) {
    return <p className={styles.muted}>This notification has no delivery number, so no batch details are available.</p>;
  }

  return (
    <div className={styles.stack}>
      <ExtraBatchSection deliveryNo={deliveryNo} />
      <BatchSelectionSection deliveryNo={deliveryNo} />
    </div>
  );
}