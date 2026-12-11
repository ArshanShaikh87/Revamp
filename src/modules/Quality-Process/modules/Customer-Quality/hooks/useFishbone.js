import { useEffect, useMemo, useState } from 'react';
import { getEightDRecord, getFishboneData, getValidationRemarks, saveFishbone } from '../../../services/customer/eightDApi';
import { buildExtraCausesPayload, toRemarkMap } from '../utils/extraCauses';
import { buildFishbonePayload, toDraft } from '../utils/fishbone';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the causes.';
const SAVE_ERROR = 'Could not save the causes. Please try again.';

// useAsyncList keeps arrays, so everything the tab needs travels together as a one item list.
const loadFishbone = async (ncpNo, signal) => {
  const [fishbone, remarkRows, eightD] = await Promise.all([getFishboneData(ncpNo, signal), getValidationRemarks(ncpNo, signal), getEightDRecord(ncpNo, signal)]);
  return [{ ...fishbone, remarks: toRemarkMap(remarkRows), createdBy: eightD?.s_created_by ?? '' }];
};

/** D4 fishbone of a notification: the saved causes (grid and extra causes) and saving them. */
export default function useFishbone({ ncpNo, toast }) {
  const { rows, isLoading, error, run } = useAsyncList(loadFishbone, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);
  const data = rows[0] ?? null;

  useEffect(() => {
    run(ncpNo);
  }, [run, ncpNo]);

  const saved = useMemo(() => (data ? toDraft(data.record) : null), [data]);

  /** Sends one request body and reloads the causes. Returns true when it worked. */
  const persist = async (payload, failMessage) => {
    setIsSaving(true);
    try {
      await saveFishbone(payload);
      toast.success('Record saved successfully.');
      await run(ncpNo);
      return true;
    } catch (e) {
      toast.error(e.userMessage || failMessage);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  /** Saves the whole grid. */
  const save = (draft, failMessage = SAVE_ERROR) => persist(buildFishbonePayload(ncpNo, draft), failMessage);

  /** Saves the extra causes of one category; the grid is sent as it was last saved. */
  const saveExtra = (suffix, extraCauses, failMessage = SAVE_ERROR) => persist(buildExtraCausesPayload(ncpNo, saved, suffix, extraCauses), failMessage);
    const reload = () => run(ncpNo);
  return {
    saved,
    record: data?.record ?? null,
    remarks: data?.remarks ?? {},
    createdBy: data?.createdBy ?? '',
    rootCauses: data?.rootCauses ?? [],
    isLoading,
    error,
    isSaving,
    save,
    saveExtra,
    reload,
  };
}