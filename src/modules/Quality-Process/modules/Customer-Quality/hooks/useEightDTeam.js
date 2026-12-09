import { useEffect, useState } from 'react';
import { getTeamMembers, removeTeamMember, saveTeamMember } from '../../../services/customer/eightDApi';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the team members.';

/** D1 team of a notification: list, add / update and remove. */
export default function useEightDTeam({ ncpNo, userId, toast }) {
  const { rows: members, isLoading, error, run } = useAsyncList(getTeamMembers, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  /** Runs a change, reloads the list and reports the result. Returns true when it worked. */
  const changeAndReload = async (change, successMessage, failureMessage) => {
    setIsSaving(true);
    try {
      await change();
      toast.success(successMessage);
      await run(ncpNo);
      return true;
    } catch {
      toast.error(failureMessage);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const save = (form, memberId) =>
    changeAndReload(
      () => saveTeamMember({ ...form, ncpNo, userId, memberId }),
      memberId ? 'Team member updated.' : 'Team member added.',
      'Could not save the team member. Please try again.'
    );

  const remove = (member) => changeAndReload(() => removeTeamMember(member.n_user_no), 'Team member removed.', 'Could not remove the team member. Please try again.');

  return { members, isLoading, error, isSaving, save, remove };
}