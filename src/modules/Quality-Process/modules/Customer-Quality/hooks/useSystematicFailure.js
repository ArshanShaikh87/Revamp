import { useEffect, useMemo, useState } from 'react';
import { getSfaData, removeAllSfaWhys, removeSfaWhy, saveSfaAssessment, saveSfaWhy } from '../../../services/customer/eightDApi';
import { getContext, getLevelNumber, isWhyRequired, sortWhys, toAnswers } from '../utils/systematicFailure';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the Systematic Failure Assessment.';
const SAVE_ERROR = 'Could not save. Please try again.';

// useAsyncList keeps arrays, so the answers and the whys travel together as a one item list.
const loadSfa = async (ncpNo, signal) => [await getSfaData(ncpNo, signal)];

/** Systematic Failure Assessment of a notification: the two answers, the whys, and saving them. */
export default function useSystematicFailure({ ncpNo, toast }) {
  const { rows, error, hasLoaded, run } = useAsyncList(loadSfa, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingAnswers, setPendingAnswers] = useState(null); // answers shown while they are being saved
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  const savedAnswers = useMemo(() => toAnswers(data?.assessment), [data]);
  const whys = useMemo(() => sortWhys(data?.whys ?? []), [data]);

  /** Runs one change, reloads the data and tells the user if it failed. Returns true when it worked. */
  const perform = async (action, successMessage = '') => {
    setIsSaving(true);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
      await run(ncpNo);
      return true;
    } catch (e) {
      toast.error(e.userMessage || SAVE_ERROR);
      return false;
    } finally {
      setIsSaving(false);
      setPendingAnswers(null);
    }
  };

  /** Saves the answers; clearWhys first removes every saved why (the answers made them obsolete). */
  const saveAnswers = (next, { clearWhys = false, successMessage = '' } = {}) => {
    setPendingAnswers(next);
    return perform(async () => {
      if (clearWhys) await removeAllSfaWhys(ncpNo);
      await saveSfaAssessment({ ncpNo, ...next, context: getContext(next) });
    }, successMessage);
  };

  /** Adds a why, or updates the one with detailId. */
  const saveWhy = ({ level, description }, detailId) => {
    if (!isWhyRequired(savedAnswers)) {
      toast.error('Cannot save Why: the assessment does not require a Why-Why analysis right now.');
      return false;
    }
    return perform(() => saveSfaWhy({ ncpNo, detailId, level, sequence: getLevelNumber(level), description: description.trim(), context: getContext(savedAnswers) }));
  };

  const removeWhy = (detailId) => perform(() => removeSfaWhy(detailId));

  return { hasLoaded, error, answers: pendingAnswers ?? savedAnswers, whys, isSaving, saveAnswers, saveWhy, removeWhy };
}