import { useEffect, useMemo, useState } from 'react';
import { getContainmentActions, getEightDRecord, saveContainmentAction, sendAssignedMail } from '../../../services/customer/eightDApi';
import { getAssignedUsers } from '../utils/containment';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the containment actions.';

// useAsyncList keeps arrays, so the record and its actions travel together as a one item list.
const loadBoth = async (ncpNo, signal) => {
  const [record, actions] = await Promise.all([getEightDRecord(ncpNo, signal), getContainmentActions(ncpNo, signal)]);
  return [{ record, actions }];
};

/** D3 containment actions of a notification: saved rows, saving one row and mailing the assigned users. */
export default function useContainmentActions({ ncpNo, userId, mailContext, toast }) {
  const { rows, isLoading, error, run } = useAsyncList(loadBoth, LOAD_ERROR);
  const [savingKey, setSavingKey] = useState(null);
  const [isMailing, setIsMailing] = useState(false);
  const [mailSentNow, setMailSentNow] = useState(false);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  const savedByKey = useMemo(() => new Map((data?.actions ?? []).map((saved) => [saved.s_reviw_detail, saved])), [data]);
  const assignedUsers = useMemo(() => getAssignedUsers([...savedByKey.values()]), [savedByKey]);
  const isMailSent = mailSentNow || Number(data?.record?.containmentMailSent) === 1;

  /** Saves one row and reloads the list. Returns true when it worked. */
  const saveRow = async (action, form, saved) => {
    setSavingKey(action.key);
    try {
      await saveContainmentAction({ ncpNo, actionKey: action.key, detailId: saved?.n_qly_details_no, ...form });
      toast.success('Record saved successfully.');
      await run(ncpNo);
      return true;
    } catch {
      toast.error('Could not save this action. Session expired Please login again.');
      return false;
    } finally {
      setSavingKey(null);
    }
  };

  const sendMail = async () => {
    setIsMailing(true);
    try {
      await sendAssignedMail({ ncpNo, assignedUsers, sentBy: userId, ...mailContext });
      setMailSentNow(true);
      toast.success('Mail sent successfully.');
    } catch {
      toast.error('Could not send the mail. Please try again.');
    } finally {
      setIsMailing(false);
    }
  };

  return { record: data?.record ?? null, savedByKey, assignedUsers, isMailSent, isLoading, error, savingKey, isMailing, saveRow, sendMail };
}