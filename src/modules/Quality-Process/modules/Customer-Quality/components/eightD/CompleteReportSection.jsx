import React, { useState } from 'react';
import { Button, ConfirmDialog, useToast } from '../../../../components/ui';
import useCompleteReport from '../../hooks/useCompleteReport';
import ClosureSection from './ClosureSection';
import styles from './ProblemClosureTab.module.css';

/**
 * The Complete button (legacy #btn_complete_report): shown to the creator once the Quality Head and the Unit Head have approved.
 * Completing closes the report for good: the backend builds the PDF and sends the mails.
 */
export default function CompleteReportSection({ ncpNo, userId, canEdit, canComplete, days, closureDate, onCompleted }) {
  const toast = useToast();
  const { busy, check, complete } = useCompleteReport({ ncpNo, userId, days, closureDate, toast, onCompleted });
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!canEdit) return null; // a closed report has nothing left to complete

  const handleClick = async () => {
    const problem = await check();
    if (problem) {
      toast.error(problem);
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    await complete();
    setConfirmOpen(false);
  };

  return (
    <ClosureSection title="Complete report" hint="Completing closes this report. Afterwards nothing in it can be changed.">
      {!canComplete && <p className={styles.note}>The creator of this notification can complete the report after both the Quality Head and the Unit Head have approved it.</p>}
      {canComplete && (
        <>
          <div className={styles.formActions}>
            <Button variant="primary" onClick={handleClick} loading={busy === 'check'} disabled={busy === 'complete'}>Complete report</Button>
          </div>
          {busy === 'complete' && <p className={styles.note}>Completing the report. This can take a few seconds while the report PDF is prepared.</p>}
        </>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Complete report"
        message="Once you complete this report it cannot be changed any more, and the report PDF and the closure mails are sent. Do you want to complete it?"
        confirmText="Complete"
        loading={busy === 'complete'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </ClosureSection>
  );
}