import React, { useMemo } from 'react';
import { Button, DataTable, Panel, useToast } from '../../../../components/ui';
import useDeliveryBatches from '../../hooks/useDeliveryBatches';
import { showOrDash } from '../../utils/batchLabels';
import styles from './batch.module.css';

const PAGE_SIZE = 10;

const buildColumns = ({ isChecked, onToggle }) => [
  {
    key: 'select',
    label: 'Action',
    render: (batch) => (
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={isChecked(batch)}
        onChange={(event) => onToggle(batch, event.target.checked)}
        aria-label={`Select batch ${batch.s_batch_no}`}
      />
    ),
  },
  { key: 's_batch_no', label: 'Batch No.', sortable: true },
  { key: 'n_qnt', label: 'Qty' },
  { key: 'n_prod_ordr_no', label: 'Production & Order No.' },
  { key: 's_work_centr_name', label: 'Work Center Name', render: (batch) => showOrDash(batch.s_work_centr_name) },
  { key: 's_cmplt_frm_shift', label: 'Shift' },
  { key: 's_date_cmplt_lot_produc', label: 'Date' },
];

/** "Batch Details": tick the batches that belong to the complaint, then save. */
export default function BatchSelectionSection({ deliveryNo }) {
  const toast = useToast();
  const { batches, isLoading, error, isChecked, toggle, hasChanges, isSaving, save, reset } = useDeliveryBatches({ deliveryNo, toast });
  const columns = useMemo(() => buildColumns({ isChecked, onToggle: toggle }), [isChecked, toggle]);

  return (
    <Panel title="Batch Details" variant="light">
      <p className={styles.hint}>Select the batch details under this complaint, then click Add Record.</p>

      <div className={styles.actions}>
        <Button variant="success" onClick={save} loading={isSaving} disabled={!hasChanges}>Add Record</Button>
        <Button variant="secondary" onClick={reset} disabled={!hasChanges || isSaving}>Reset</Button>
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      <DataTable columns={columns} data={batches} rowKey="n_id" loading={isLoading} pageSize={PAGE_SIZE} emptyText="No batches found for this delivery." />
    </Panel>
  );
}