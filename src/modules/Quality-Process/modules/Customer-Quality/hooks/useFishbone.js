import { useEffect, useMemo, useState } from 'react';
import { getFishboneData, saveFishbone } from '../../../services/customer/eightDApi';
import { buildFishbonePayload, toDraft } from '../utils/fishbone';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the causes.';
const SAVE_ERROR = 'Could not save the causes. Please try again.';

// useAsyncList keeps arrays, so the record and the root-cause rows travel together as a one item list.
const loadFishbone = async (ncpNo, signal) => [await getFishboneData(ncpNo, signal)];

/** D4 fishbone of a notification: the saved causes and saving the grid. */
export default function useFishbone({ ncpNo, toast }) {
  const { rows, isLoading, error, run } = useAsyncList(loadFishbone, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  const saved = useMemo(() => (data ? toDraft(data.record) : null), [data]);

  /** Saves the whole grid and reloads it. Returns true when it worked. */
  const save = async (draft, failMessage = SAVE_ERROR) => {
    setIsSaving(true);
    try {
      await saveFishbone(buildFishbonePayload(ncpNo, draft));
      toast.success('Record saved successfully.');
      await run(ncpNo);
      return true;
    } catch {
      toast.error(failMessage);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { saved, rootCauses: data?.rootCauses ?? [], isLoading, error, isSaving, save };
}