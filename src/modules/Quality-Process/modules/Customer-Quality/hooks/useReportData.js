import { useEffect } from 'react';
import { getContainmentActions, getEightDRecord } from '../../../services/customer/eightDApi';
import { getReportBatches, getReportTeamRows } from '../../../services/customer/reportApi';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the report.';

// useAsyncList keeps arrays, so the whole report travels as a one item list ([] = notification not found).
const loadReport = async (ncpNo, signal) => {
  const record = await getEightDRecord(ncpNo, signal);
  if (!record) return [];
  const [team, containment, batches] = await Promise.all([
    getReportTeamRows(ncpNo, signal),
    getContainmentActions(ncpNo, signal),
    getReportBatches(record.s_delivery_no, signal),
  ]);
  return [{ record, team, containment, batches }];
};

/** Everything the 8D report shows, loaded once. */
export default function useReportData(ncpNo) {
  const { rows, error, hasLoaded, run } = useAsyncList(loadReport, LOAD_ERROR);

  useEffect(() => {
    if (ncpNo) run(ncpNo);
  }, [run, ncpNo]);

  return { report: rows[0] ?? null, error, hasLoaded };
}