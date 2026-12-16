import { useEffect, useMemo, useState } from 'react';
import { getCorrectiveActionData, getEightDRecord, removeCorrectiveAction, saveCorrectiveAction, sendAssignedMail } from '../../../services/customer/eightDApi';
import { buildCauseTabs, groupActions } from '../utils/correctiveActions';
import { isSameUser } from '../utils/containment';
import useAsyncList from './useAsyncList';
import useAutoRefresh from './useAutoRefresh';


const LOAD_ERROR = 'Could not load the corrective actions.';
const MAIL_TAB = '5'; // the legacy tab id of D5, where the mailed user lands

// useAsyncList keeps arrays, so everything the page needs travels as a one item list.
const loadAll = async (ncpNo, signal) => {
  const [record, data] = await Promise.all([getEightDRecord(ncpNo, signal), getCorrectiveActionData(ncpNo, signal)]);
  return [{ record, ...data }];
};

/** D5 corrective actions of a notification: tabs per root cause, saved actions, save and remove. */
export default function useCorrectiveActions({ ncpNo, userId, mailContext, toast, isActive = true }) {
  const { rows, isLoading, error, run } = useAsyncList(loadAll, LOAD_ERROR);
  const [busyKey, setBusyKey] = useState(null);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

    // Pick up changes made by other users / systems (an assigned user's remark, for example) without a manual refresh.
  useAutoRefresh(() => run(ncpNo, { silent: true }), { enabled: isActive && busyKey === null });

  const tabs = useMemo(() => (data ? buildCauseTabs(data.rootCauseRows, data.sfaWhyRows) : []), [data]);
  const groups = useMemo(() => groupActions(data?.actions ?? []), [data]);
  const createdBy = data?.record?.s_created_by;
  const isMainUser = !createdBy || isSameUser(createdBy, userId);

  /** Runs a change under a busy key, reloads the list and reports the result. Returns true when it worked. */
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

  /** target: { key, sequence, kind, reference }; saved is the action being edited (or undefined for a new one). */
  const save = async (target, form, saved) => {
    const worked = await runChange(
      target.key,
      () => saveCorrectiveAction({ ...target, ...form, ncpNo, detailId: saved?.n_qly_details_no, isAssignedToMe: isSameUser(form.who, userId) }),
      'Record saved successfully.',
      'Could not save this action. Please try again.'
    );
    // The main user's save also tells the assigned person (legacy); a failed mail does not undo the save.
    if (worked && isMainUser) {
      try {
        await sendAssignedMail({ ncpNo, assignedUsers: [form.who], sentBy: userId, tab: MAIL_TAB, ...mailContext });
      } catch {
        toast.error('The action was saved, but the mail to the assigned user could not be sent.');
      }
    }
    return worked;
  };

  const remove = (saved) =>
    runChange(`delete:${saved.n_qly_details_no}`, () => removeCorrectiveAction(saved.n_qly_details_no), 'Record deleted.', 'Could not delete this action. Please try again.');

  return { tabs, groups, isMainUser, isLoading, error, ready: data !== null, busyKey, save, remove };
}