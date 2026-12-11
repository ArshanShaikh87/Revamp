import { useEffect, useState } from 'react';
import { getCauseLibrary, saveCauseValidation, setCauseLibraryInReport } from '../../../services/customer/eightDApi';
import { buildCauseValidationPayload } from '../utils/causeLibrary';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the cause library.';

// useAsyncList keeps arrays, so the library travels as a one item list.
const loadLibrary = async (ncpNo, signal) => [await getCauseLibrary(ncpNo, signal)];

/**
 * D4 cause library of a notification: the causes, saving one cause and the "include in report" setting.
 * onChanged() runs after a save so the fishbone behind the window can reload (saving a cause also changes its row).
 */
export default function useCauseLibrary({ ncpNo, userId, isShownInReport, toast, onChanged }) {
  const { rows, error, hasLoaded, run } = useAsyncList(loadLibrary, LOAD_ERROR);
  const [savingId, setSavingId] = useState(null);
  const [showInReport, setShowInReport] = useState(isShownInReport);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  /** Saves one cause and reloads the library. Returns true when it worked. */
  const saveCause = async (row, suffix, form) => {
    setSavingId(row.id);
    try {
      await saveCauseValidation(buildCauseValidationPayload({ ncpNo, userId, suffix, number: row.number, text: row.text, ...form }));
      toast.success('Data added successfully.');
      await Promise.all([run(ncpNo), onChanged?.()]);
      return true;
    } catch (e) {
      toast.error(e.userMessage || 'Could not save this cause. Please try again.');
      return false;
    } finally {
      setSavingId(null);
    }
  };

  /** Shows the new value at once and puts the old one back when the backend refuses it. */
  const changeShowInReport = async (isShown) => {
    setShowInReport(isShown);
    try {
      await setCauseLibraryInReport(ncpNo, isShown);
    } catch {
      setShowInReport(!isShown);
      toast.error('Cause library report setting could not be saved. Please try again.');
    }
  };

  return { causes: data?.causes ?? [], defectType: data?.defectType ?? '', hasLoaded, error, savingId, saveCause, showInReport, changeShowInReport };
}