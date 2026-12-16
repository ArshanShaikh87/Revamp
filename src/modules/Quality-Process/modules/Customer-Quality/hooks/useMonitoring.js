import { useEffect, useMemo, useState } from 'react';
import { getEightDRecord, getMonitoringData, removeCorrectiveAction, saveMonitoringRecord } from '../../../services/customer/eightDApi';
import { isSameUser } from '../utils/containment';
import { findPendingAction, PENDING_STATUS } from '../utils/monitoring';
import useAsyncList from './useAsyncList';
import useAutoRefresh from './useAutoRefresh';

const LOAD_ERROR = 'Could not load the monitoring records.';
const PENDING_NOTICE =
  'This record is marked as Pending. Pending records must not be left open: please complete it and set the status to "Completed" or "Completed but not effective" at the earliest. Until then you will get a reminder mail every 48 hours.';

const loadAll = async (ncpNo, signal) => {
  const [record, data] = await Promise.all([getEightDRecord(ncpNo, signal), getMonitoringData(ncpNo, signal)]);
  return [{ record, ...data }];
};

/** D6 monitoring effectiveness of a notification: the D5 actions to monitor, the saved records, save and remove. */
export default function useMonitoring({ ncpNo, userId, toast,isActive = true }) {
  const { rows, error, run } = useAsyncList(loadAll, LOAD_ERROR);
  const [busyKey, setBusyKey] = useState(null);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);
 useAutoRefresh(() => run(ncpNo, { silent: true }), { enabled: isActive && busyKey === null });
  const records = useMemo(() => [...(data?.records ?? [])].sort((a, b) => Number(a.n_qly_details_no) - Number(b.n_qly_details_no)), [data]);
  const actions = data?.actions ?? [];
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

  /** saved is the record being edited (undefined for a new one). Returns true when it worked. */
  const save = async (form, saved) => {
    const pending = findPendingAction(form.actionId, actions);
    if (pending) {
      toast.error(`Assigned user '${pending.assigned_user || 'Assigned User'}' has not added the corrective action remark yet. Please wait for it before adding D6 records.`);
      return false;
    }
    const action = actions.find((item) => String(item.s_col_7) === String(form.actionId));
    const worked = await runChange(
      'save',
      () => saveMonitoringRecord({ ncpNo, detailId: saved?.n_qly_details_no, action: saved?.s_col_1 ?? action?.corrective_action ?? '', ...form }),
      'Record saved successfully.',
      'Could not save this record. Please try again.'
    );
    if (worked && form.status === PENDING_STATUS) toast.warning(PENDING_NOTICE, 10000);
    return worked;
  };

  const remove = (saved) =>
    runChange(`delete:${saved.n_qly_details_no}`, () => removeCorrectiveAction(saved.n_qly_details_no), 'Record deleted.', 'Could not delete this record. Please try again.');

  return { actions, records, isMainUser, error, ready: data !== null, busyKey, save, remove };
}