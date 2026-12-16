import { useEffect, useMemo, useState } from 'react';
import {
  getEightDRecord,
  getPreventionActions,
  getPreventionFiles,
  removeCorrectiveAction,
  removePreventionFile,
  savePreventionAction,
  sendAssignedMail,
  uploadPreventionFile,
} from '../../../services/customer/eightDApi';
import { isSameUser } from '../utils/containment';
import useAsyncList from './useAsyncList';
import useAutoRefresh from './useAutoRefresh';

const LOAD_ERROR = 'Could not load the prevention actions.';
const MAIL_TAB = '7A'; // the legacy tab id of D7, where the mailed user lands

const loadAll = async (ncpNo, signal) => {
  const [record, actions, files] = await Promise.all([getEightDRecord(ncpNo, signal), getPreventionActions(ncpNo, signal), getPreventionFiles(ncpNo, signal)]);
  return [{ record, actions, files }];
};

/** D7 prevention of a notification: the saved actions and attachments, save / remove, upload / remove file. */
export default function usePrevention({ ncpNo, userId, mailContext, toast, isActive = true }) {
  const { rows, error, run } = useAsyncList(loadAll, LOAD_ERROR);
  const [busyKey, setBusyKey] = useState(null);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  useAutoRefresh(() => run(ncpNo, { silent: true }), { enabled: isActive && busyKey === null });

  const actions = useMemo(() => [...(data?.actions ?? [])].sort((a, b) => Number(a.n_qly_details_no) - Number(b.n_qly_details_no)), [data]);
  const files = data?.files ?? [];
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
  const save = async (form, saved) => {
    const worked = await runChange(
      'save',
      () => savePreventionAction({ ncpNo, detailId: saved?.n_qly_details_no, ...form }),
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

  /** One request per file; stops at the first failure. */
  const upload = async (fileList, description) =>
    runChange(
      'upload',
      async () => {
        for (const file of fileList) {
          await uploadPreventionFile({ ncpNo, file, description });
        }
      },
      fileList.length > 1 ? 'Files uploaded.' : 'File uploaded.',
      'Could not upload the file. Please try again.'
    );

  const removeFile = (file) => runChange(`file:${file.n_tbl_qlt_upld_no}`, () => removePreventionFile(file.n_tbl_qlt_upld_no), 'File deleted.', 'Could not delete the file. Please try again.');

  return { actions, files, isMainUser, error, ready: data !== null, busyKey, save, remove, upload, removeFile };
}