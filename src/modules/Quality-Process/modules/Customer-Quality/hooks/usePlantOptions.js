import { useEffect, useState } from 'react';
import { getPlantOptions } from '../../../services/customer/complaintApi';

/** Plant codes of the "Plant" filter. Empty list while loading or on failure (filter stays usable as "All"). */
export default function usePlantOptions() {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    getPlantOptions(controller.signal)
      .then(setOptions)
      .catch(() => setOptions([]));
    return () => controller.abort();
  }, []);

  return options;
}