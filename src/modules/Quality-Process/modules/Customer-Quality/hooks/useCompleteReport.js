import { useState } from 'react';
import { completeReport, getD6Completion, getEightDRecord } from '../../../services/customer/eightDApi';
import { completionBlock, getDmsNumber } from '../utils/closure';

/** The Complete button of the closure page: check the report, then complete it. */
export default function useCompleteReport({ ncpNo, userId, days, closureDate, toast, onCompleted }) {
  const [busy, setBusy] = useState(null); // 'check' | 'complete' | null

  /** Newest copy of the notification and the D6 count; both are read again right before every step. */
  const load = async () => {
    const [record, d6] = await Promise.all([getEightDRecord(ncpNo), getD6Completion(ncpNo)]);
    return { record, d6 };
  };

  /** Returns '' when the report can be completed, otherwise the reason. */
  const check = async () => {
    setBusy('check');
    try {
      const { record, d6 } = await load();
      return record ? completionBlock({ record, d6 }) : 'This notification could not be found.';
    } catch {
      return 'Could not check the report. Please try again.'; // an irreversible step must not go on without its checks
    } finally {
      setBusy(null);
    }
  };

  /** Completes the report. Returns true when it worked. */
  const complete = async () => {
    setBusy('complete');
    let worked = false;
    let dmsNumber = null;
    try {
      const { record, d6 } = await load(); // the whole record is rewritten, so use the newest one
      const problem = record ? completionBlock({ record, d6 }) : 'This notification could not be found.';
      if (problem) {
        toast.error(problem);
      } else {
        const response = await completeReport({ record, userId, days, closureDate });
        dmsNumber = getDmsNumber(response, ncpNo);
        toast.success('Report completed successfully.');
        worked = true;
      }
    } catch {
      // The backend saves the status first and builds the PDF and mails afterwards, so a failed call can still have closed the report.
      toast.error('The report could not be completed completely. Please check its status and try again if it is still in progress.');
    } finally {
      setBusy(null);
    }
    await onCompleted?.({ dmsNumber }); // dmsNumber is null when the report was not completed
    return worked;
  };

  return { busy, check, complete };
}