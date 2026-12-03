import React, { useEffect, useState } from 'react';
import { Modal, Button } from '../../../../components/ui';
import { getComplaintDetail } from '../../../../services/customer/complaintApi';
import { NOTIFICATION_DETAIL_FIELDS } from '../../constants/detailFields';
import styles from '../CustomerQualityTabs.module.css';

/** "View" popup of a notification (legacy #myModal + noti_data). Pass ncpNo = null to keep it closed. */
export default function ComplaintDetailModal({ ncpNo, onClose }) {
  const [result, setResult] = useState({ ncpNo: null, detail: null, failed: false });

  useEffect(() => {
    if (!ncpNo) return undefined;
    const controller = new AbortController();
    getComplaintDetail(ncpNo, controller.signal)
      .then((detail) => setResult({ ncpNo, detail, failed: false }))
      .catch((e) => e.name !== 'AbortError' && setResult({ ncpNo, detail: null, failed: true }));
    return () => controller.abort();
  }, [ncpNo]);

  const isCurrent = result.ncpNo === ncpNo;
  const loading = Boolean(ncpNo) && !isCurrent;
  const detail = isCurrent ? result.detail : null;
  const failed = isCurrent && result.failed;

  return (
    <Modal isOpen={Boolean(ncpNo)} onClose={onClose} title={`Notification ${ncpNo ?? ''}`} size="lg" footerActions={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {loading && <p className={styles.muted}>Loading...</p>}
      {failed && <p className={styles.error}>Could not load the notification details.</p>}
      {isCurrent && !failed && !detail && <p className={styles.muted}>No details found.</p>}
      {detail && (
        <dl className={styles.detailGrid}>
          {NOTIFICATION_DETAIL_FIELDS.map(([label, getValue]) => (
            <React.Fragment key={label}>
              <dt className={styles.detailLabel}>{label}</dt>
              <dd>{getValue(detail) || '--'}</dd>
            </React.Fragment>
          ))}
        </dl>
      )}
    </Modal>
  );
}