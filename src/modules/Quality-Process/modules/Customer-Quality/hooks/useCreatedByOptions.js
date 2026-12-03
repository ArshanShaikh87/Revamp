import { useEffect, useState } from 'react';
import { getCreatedByOptions } from '../../../services/customer/complaintApi';

/**
 * Options of the "Created By" filter.
 * Returns null while loading, when the user has no access, or when loading failed;
 * the filter is simply hidden in those cases (it is optional).
 */
export default function useCreatedByOptions(userId) {
  const [options, setOptions] = useState(null);

  useEffect(() => {
    if (!userId) return undefined;
    const controller = new AbortController();

    getCreatedByOptions(userId, controller.signal)
      .then(setOptions)
      .catch(() => setOptions(null));

    return () => controller.abort();
  }, [userId]);

  return options;
}