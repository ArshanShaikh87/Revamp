import { useEffect, useState } from 'react';
import { getEightDRecord, saveProblemDefinition } from '../../../services/customer/eightDApi';
import { getSaveErrorMessage } from '../utils/problemDefinition';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the problem definition.';

// useAsyncList keeps arrays, so the single record travels as a one item list.
const loadAsList = async (ncpNo, signal) => {
  const record = await getEightDRecord(ncpNo, signal);
  return record ? [record] : [];
};

/** D2 problem definition of a notification: loads the saved record and saves changes. */
export default function useProblemDefinition({ ncpNo, userId, toast }) {
  const { rows, isLoading, error, run } = useAsyncList(loadAsList, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);
  const record = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  /** Saves, reloads the record and reports the result. Returns true when it worked. */
  const save = async ({ descriptionHtml, breakdown }) => {
    setIsSaving(true);
    try {
      const latest = (await getEightDRecord(ncpNo)) ?? record; // never send back a stale copy of what D2 does not edit
      await saveProblemDefinition({ record: latest, userId, descriptionHtml, breakdown });
      toast.success('Problem definition saved.');
      await run(ncpNo);
      return true;
    } catch (saveError) {
      toast.error(getSaveErrorMessage(saveError));
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { record, isLoading, error, isSaving, save };
}