import { useEffect, useMemo, useState } from 'react';
import { getEightDRecord, getReviewRecords, removeCorrectiveAction, saveReviewRecord } from '../../../services/customer/eightDApi';
import { isSameUser } from '../utils/containment';
import useAsyncList from './useAsyncList';
import useAutoRefresh from './useAutoRefresh';

const LOAD_ERROR = 'Could not load the review records.';

const loadAll = async (ncpNo, signal) => {
  const [record, records] = await Promise.all([getEightDRecord(ncpNo, signal), getReviewRecords(ncpNo, signal)]);
  return [{ record, records }];
};

/** Review - Documents / Systems of a notification: the saved rows, save and remove. */
export default function useReview({ ncpNo, userId, toast, isActive = true }) {
  const { rows, error, run } = useAsyncList(loadAll, LOAD_ERROR);
  const [busyKey, setBusyKey] = useState(null);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  useAutoRefresh(() => run(ncpNo, { silent: true }), { enabled: isActive && busyKey === null });

  const records = useMemo(() => [...(data?.records ?? [])].sort((a, b) => Number(a.n_qly_details_no) - Number(b.n_qly_details_no)), [data]);
  const createdBy = data?.record?.s_created_by;
  const isMainUser = !createdBy || isSameUser(createdBy, userId);

  const runChange = async (key, change, successMessage, failureMessage) => {
    setBusyKey(key);
    try {
      await change();
      toast.success(successMessage);
      await run(ncpNo);
      return true;
    } catch {
      toast.error(failureMessage);
      return false;
    } finally {
      setBusyKey(null);
    }
  };

  /** saved is the row being edited (undefined for a new one). Returns true when it worked. */
  const save = (form, saved) =>
    runChange('save', () => saveReviewRecord({ ncpNo, detailId: saved?.n_qly_details_no, ...form }), 'Record saved successfully.', 'Could not save this record. Please try again.');

  const remove = (saved) =>
    runChange(`delete:${saved.n_qly_details_no}`, () => removeCorrectiveAction(saved.n_qly_details_no), 'Record deleted.', 'Could not delete this record. Please try again.');

  return { records, isMainUser, error, ready: data !== null, busyKey, save, remove };
}