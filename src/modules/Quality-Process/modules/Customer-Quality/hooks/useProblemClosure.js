import { useEffect, useMemo, useRef, useState } from 'react';
import { getClosureData, getProgressRecords, getTeamMembers, saveProgressStage } from '../../../services/customer/eightDApi';
import { CLOSURE_LABEL, PROGRESS_STAGES, stageDates, totalDays, validateClosureDate } from '../utils/closure';
import { isSameUser } from '../utils/containment';
import useAsyncList from './useAsyncList';
import useAutoRefresh from './useAutoRefresh';

const LOAD_ERROR = 'Could not load the problem closure.';

const loadAll = async (ncpNo, signal) => {
  const [closureData, saved, team] = await Promise.all([getClosureData(ncpNo, signal), getProgressRecords(ncpNo, signal), getTeamMembers(ncpNo, signal)]);
  return [{ ...closureData, saved, team }];
};

/** Problem Closure of a notification: stage dates, closure date, D1 team (sign-off) and the total time. */
export default function useProblemClosure({ ncpNo, userId, canEdit, toast, isActive = true }) {
  const { rows, error, run } = useAsyncList(loadAll, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);
  const autoSaved = useRef(new Set()); // stages already tried in this visit, so a reload never saves one twice
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  useAutoRefresh(() => run(ncpNo, { silent: true }), { enabled: isActive && !isSaving });

  const dates = useMemo(() => (data ? stageDates(data) : {}), [data]);
  const days = useMemo(() => (data ? totalDays(data) : ''), [data]);
  const closure = data?.saved.find((row) => row.s_col_1 === CLOSURE_LABEL) ?? null;
  const createdBy = data?.record?.s_created_by;
  const isMainUser = !createdBy || isSameUser(createdBy, userId);

  // Legacy behaviour: a stage that has a date but no saved row gets its row saved (only for a report still in progress).
  useEffect(() => {
    if (!data || !canEdit) return;
    const missing = PROGRESS_STAGES.filter((stage) => dates[stage.label] && !data.saved.some((row) => row.s_col_1 === stage.label) && !autoSaved.current.has(stage.label));
    if (missing.length === 0) return;
    missing.forEach((stage) => autoSaved.current.add(stage.label));
    (async () => {
      try {
        for (const stage of missing) {
          await saveProgressStage({ ncpNo, label: stage.label, date: dates[stage.label] }); // one after the other: the backend decides insert / update per call
        }
        await run(ncpNo, { silent: true });
      } catch {
        // Silent like the legacy page: the dates are still shown, and the next visit tries again.
      }
    })();
  }, [data, dates, canEdit, ncpNo, run]);

  /** Saves the closure date. Returns true when it worked. */
  const saveClosure = async (date) => {
    const problem = validateClosureDate(date, dates);
    if (problem) {
      toast.error(problem);
      return false;
    }
    setIsSaving(true);
    try {
      await saveProgressStage({ ncpNo, label: CLOSURE_LABEL, date });
      toast.success('Closure date saved.');
      await run(ncpNo);
      return true;
    } catch {
      toast.error('Could not save the closure date. Please try again.');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { dates, days, closure, team: data?.team ?? [], reportClosedOn: data?.record?.s_closure_date, isMainUser, error, ready: data !== null, isSaving, saveClosure };
}