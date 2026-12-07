import { useCallback, useEffect, useState } from 'react';
import { getDeliveryBatches, saveBatchSelection } from '../../../services/customer/batchApi';
import useAsyncList from './useAsyncList';

const LOAD_ERROR = 'Could not load the batches of this delivery.';
const SAVE_ERROR = 'Could not save the batch selection. Please try again.';

const isSavedAsChecked = (batch) => Boolean(Number(batch.n_ckek_batch));

/** Batches of a delivery with a checkbox each; only the boxes the user touched are sent on save. */
export default function useDeliveryBatches({ deliveryNo, toast }) {
  const { rows: batches, isLoading, error, run } = useAsyncList(getDeliveryBatches, LOAD_ERROR);
  const [changes, setChanges] = useState({}); // n_id -> checked, only where it differs from the saved value
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    run(deliveryNo);
  }, [run, deliveryNo]);

  const isChecked = useCallback((batch) => changes[batch.n_id] ?? isSavedAsChecked(batch), [changes]);

  const toggle = (batch, checked) => {
    setChanges((current) => {
      const next = { ...current };
      if (checked === isSavedAsChecked(batch)) delete next[batch.n_id]; // back to the saved value
      else next[batch.n_id] = checked;
      return next;
    });
  };

  const reset = () => setChanges({});

  const save = async () => {
    const selection = Object.entries(changes).map(([id, checked]) => ({ n_id: id, n_ckek_batch: checked }));
    if (selection.length === 0) return;

    setIsSaving(true);
    try {
      toast.success(await saveBatchSelection(selection));
      reset();
      await run(deliveryNo);
    } catch {
      toast.error(SAVE_ERROR);
    } finally {
      setIsSaving(false);
    }
  };

  return { batches, isLoading, error, isChecked, toggle, hasChanges: Object.keys(changes).length > 0, isSaving, save, reset };
}