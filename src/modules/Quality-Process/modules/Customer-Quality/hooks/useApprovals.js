import { useEffect, useMemo, useState } from 'react';
import { addApprover as addApproverRequest, decideApproval, getApprovalStatus, getApprovers, sendForApproval } from '../../../services/customer/eightDApi';
import { approvalView, approverOptions, plantOptions, ROLE_NAMES } from '../utils/approvals';
import useAsyncList from './useAsyncList';
import useAutoRefresh from './useAutoRefresh';

const LOAD_ERROR = 'Could not load the approval status.';

const loadAll = async (ncpNo, signal) => {
  // Without the list of added users the fixed lists still work (like the legacy page).
  const [row, addedUsers] = await Promise.all([getApprovalStatus(ncpNo, signal), getApprovers(signal).catch(() => [])]);
  return [{ row, addedUsers }];
};

/** Quality Head / Unit Head approval of a notification: status, who can do what, send, decide and add a head. */
export default function useApprovals({ ncpNo, userId, complaintStatus, toast, isActive = true }) {
  const { rows, error, run } = useAsyncList(loadAll, LOAD_ERROR);
  const [busyKey, setBusyKey] = useState(null);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  // An approval is decided by other people, so the page checks for it by itself.
  useAutoRefresh(() => run(ncpNo, { silent: true }), { enabled: isActive && busyKey === null });

  const row = data?.row ?? {};
  const view = useMemo(() => approvalView(row, userId), [row, userId]);
  const qhOptions = useMemo(() => approverOptions('QH', data?.addedUsers ?? []), [data]);
  const uhOptions = useMemo(() => approverOptions('UH', data?.addedUsers ?? []), [data]);
  const plants = useMemo(() => plantOptions(data?.addedUsers ?? []), [data]);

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

  const send = (role, approverId, plant) =>
    runChange(
      `send:${role}`,
      () => sendForApproval({ role, ncpNo, approverId, plant, sentBy: userId, status: complaintStatus ?? '2' }),
      `Sent for ${ROLE_NAMES[role]} approval.`,
      'Could not send for approval. Please try again.'
    );

  const decide = (role, decision, remarks) =>
    runChange(
      `decide:${role}`,
      () => decideApproval({ role, ncpNo, decision, remarks, userId }),
      `Report ${decision.toLowerCase()} by ${ROLE_NAMES[role]}.`,
      'Could not update the approval. Please try again.'
    );

  const addApprover = (form) => runChange('add', () => addApproverRequest(form), `New ${ROLE_NAMES[form.role]} added.`, 'Could not add the user. Please try again.');

  return { ready: data !== null, error, row, view, qhOptions, uhOptions, plants, busyKey, send, decide, addApprover };
}