import { useCallback, useEffect, useRef, useState } from 'react';
import { searchComplaints } from '../../../services/customer/complaintApi';
import { getEightDAdminFlag } from '../utils/sessionUser';

const ERROR_MESSAGE = 'Could not load complaints. Please try again.';

/** Loads complaints for the search tab. A new search cancels the one still running. */
export default function useComplaintSearch(userId) {
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const activeRequest = useRef(null);

  useEffect(() => () => activeRequest.current?.abort(), []);

  const search = useCallback(
    async (filters) => {
      activeRequest.current?.abort();
      const controller = new AbortController();
      activeRequest.current = controller;

      setIsLoading(true);
      setErrorMessage('');
      try {
        const rows = await searchComplaints({ userId, eightDAdminFlag: getEightDAdminFlag(), filters }, controller.signal);
        setComplaints(rows);
      } catch (error) {
        if (error.name === 'AbortError') return; // replaced by a newer search
        setComplaints([]);
        setErrorMessage(ERROR_MESSAGE);
      } finally {
        if (activeRequest.current === controller) setIsLoading(false);
      }
    },
    [userId]
  );

  return { complaints, isLoading, errorMessage, search };
}