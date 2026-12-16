import { useEffect, useState } from 'react';
import { getEightDRecord, saveProblemAwareness } from '../../../services/customer/eightDApi';
import { parseProblemDefinition, validateBreakdown } from '../utils/problemDefinition';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the problem awareness.';

const loadAsList = async (ncpNo, signal) => {
  const record = await getEightDRecord(ncpNo, signal);
  return record ? [record] : [];
};

/** Problem Awareness of a notification: loads the saved record and saves changes. */
export default function useProblemAwareness({ ncpNo, userId, toast }) {
  const { rows, error, run } = useAsyncList(loadAsList, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);
  const record = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  /** Saves, reloads and reports the result. Returns true when it worked. */
  const save = async (form) => {
    setIsSaving(true);
    try {
      // The backend rewrites the whole record, so build the payload from the newest copy (D2 may have been saved since this tab loaded).
      const latest = await getEightDRecord(ncpNo);
      if (!latest) throw new Error('Notification not found');
      const missing = validateBreakdown(parseProblemDefinition(latest.s_problem_defination).breakdown);
      if (missing) {
        toast.error(`Please complete the D2 Problem Definition first. ${missing}`);
        return false;
      }
      await saveProblemAwareness({ record: latest, userId, form });
      toast.success('Problem awareness saved.');
      await run(ncpNo);
      return true;
    } catch {
      toast.error('Could not save the problem awareness. Please try again.');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { record, error, isSaving, save };
}