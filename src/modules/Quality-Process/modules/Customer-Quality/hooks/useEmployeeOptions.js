import { useEffect } from 'react';
import { getEmployeeOptions } from '../../../services/customer/eightDApi';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the list of users.';

/** User names for the "who" dropdowns of the 8D form. */
export default function useEmployeeOptions() {
  const { rows: employees, isLoading, error, run } = useAsyncList(getEmployeeOptions, LOAD_ERROR);

  useEffect(() => {
    run();
  }, [run]);

  return { employees, isLoading, error };
}