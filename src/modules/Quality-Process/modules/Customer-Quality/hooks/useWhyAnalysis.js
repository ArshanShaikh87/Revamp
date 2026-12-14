import { useEffect, useMemo, useState } from 'react';
import { getWhyAnalysisRows, removeWhyAnalysis, saveWhyAnalysis } from '../../../services/customer/eightDApi';
import { buildSections, getNextBlock, toStoredLevel } from '../utils/rootCauseAnalysis';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the Root Cause Analysis.';
const SAVE_ERROR = 'Could not save. Please try again.';

/** Root Cause Analysis of a notification: the root causes with their why-why analysis, and saving / deleting a why. */
export default function useWhyAnalysis({ ncpNo, toast }) {
  const { rows, error, hasLoaded, run } = useAsyncList(getWhyAnalysisRows, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  const sections = useMemo(() => buildSections(rows), [rows]);
  const nextBlock = useMemo(() => getNextBlock(rows), [rows]);

  /** Runs one change, reloads the data and tells the user if it failed. Returns true when it worked. */
  const perform = async (action) => {
    setIsSaving(true);
    try {
      await action();
      await run(ncpNo);
      return true;
    } catch (e) {
      toast.error(e.userMessage || SAVE_ERROR);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const saveWhy = (row, kind, { number, description }) =>
    perform(() => saveWhyAnalysis({ ncpNo, detailId: row.n_qly_details_no, why: toStoredLevel(kind, number), description: description.trim() }));

  const removeWhy = (row, kind, number) =>
    perform(() => removeWhyAnalysis({ ncpNo, detailId: row.n_qly_details_no, why: toStoredLevel(kind, number) }));

  return { hasLoaded, error, sections, nextBlock, isSaving, saveWhy, removeWhy };
}