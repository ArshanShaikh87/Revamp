import { useCallback, useEffect } from 'react';
import { getComplaintDetail } from '../../../services/customer/complaintApi';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load this notification.';

// useAsyncList keeps arrays, so the single notification travels as a one item list.
const loadAsList = async (ncpNo, signal) => {
  const detail = await getComplaintDetail(ncpNo, signal);
  return detail ? [detail] : [];
};

/** The notification the 8D form belongs to (header details at the top of the page). */
export default function useEightDComplaint(ncpNo) {
  const { rows, isLoading, error, hasLoaded, run } = useAsyncList(loadAsList, LOAD_ERROR);

  const reload = useCallback(() => run(ncpNo), [run, ncpNo]);

  useEffect(() => {
    if (ncpNo) reload();
  }, [ncpNo, reload]);

  const detail = rows[0] ?? null;
  const status = isLoading || (!hasLoaded && !error) ? 'loading' : error ? 'error' : detail ? 'ready' : 'missing';
  return { detail, status, reload };
}
const reload = useCallback((options) => run(ncpNo, options), [run, ncpNo]);