import { useEffect, useState } from 'react';
import { addExtraBatch, deleteExtraBatch, getExtraBatches } from '../../../services/customer/batchApi';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the operator and inspector details.';

/** Operator / inspector entries of a delivery: list, add and delete. */
export default function useExtraBatches({ deliveryNo, toast }) {
  const { rows: extraBatches, isLoading, error, run } = useAsyncList(getExtraBatches, LOAD_ERROR);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    run(deliveryNo);
  }, [run, deliveryNo]);

  /** Runs a change, reloads the list and reports the result. Returns true when it worked. */
  const changeAndReload = async (change, successMessage, failureMessage) => {
    setIsSaving(true);
    try {
      await change();
      toast.success(successMessage);
      await run(deliveryNo);
      return true;
    } catch {
      toast.error(failureMessage);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const add = (form) =>
    changeAndReload(() => addExtraBatch({ ...form, deliveryNo }), 'Operator and inspector details added.', 'Could not add the details. Please try again.');

  const remove = (extraBatch) =>
    changeAndReload(() => deleteExtraBatch(extraBatch.n_id), 'Details removed.', 'Could not remove the details. Please try again.');

  return { extraBatches, isLoading, error, isSaving, add, remove };
}