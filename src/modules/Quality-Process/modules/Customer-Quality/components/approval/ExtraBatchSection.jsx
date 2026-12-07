import React, { useMemo, useState } from 'react';
import { Button, ConfirmDialog, DataTable, Panel, useToast } from '../../../../components/ui';
import useExtraBatches from '../../hooks/useExtraBatches';
import { getOperationLabel, showOrDash } from '../../utils/batchLabels';
import ExtraBatchForm from './ExtraBatchForm';
import styles from './batch.module.css';

const buildColumns = (onDelete) => [
  { key: 's_operation_name', label: 'Operation Name', render: (row) => getOperationLabel(row.s_operation_name) },
  { key: 's_batch_no', label: 'Batch Number' },
  { key: 's_work_centr_name', label: 'Machine name', render: (row) => showOrDash(row.s_work_centr_name) },
  { key: 's_operator_name', label: 'Operator name' },
  { key: 's_inspectr_name', label: 'Inspector name' },
  { key: 's_cmplt_frm_shift', label: 'Shift', render: (row) => showOrDash(row.s_cmplt_frm_shift) },
  { key: 's_date_cmplt_lot_produc', label: 'Date', render: (row) => showOrDash(row.s_date_cmplt_lot_produc) },
  {
    key: 'action',
    label: 'Action',
    render: (row) => (
      <Button variant="danger" size="sm" onClick={() => onDelete(row)} aria-label={`Delete batch ${row.s_batch_no}`}>
        Delete
      </Button>
    ),
  },
];

/** "Name of Operator and Inspector (from complaint lot)": add form and the saved entries. */
export default function ExtraBatchSection({ deliveryNo }) {
  const toast = useToast();
  const { extraBatches, isLoading, error, isSaving, add, remove } = useExtraBatches({ deliveryNo, toast });
  const [entryToDelete, setEntryToDelete] = useState(null);
  const columns = useMemo(() => buildColumns(setEntryToDelete), []);

  const confirmDelete = async () => {
    await remove(entryToDelete);
    setEntryToDelete(null);
  };

  return (
    <Panel title="Name of Operator and Inspector (from complaint lot)" variant="light">
      <p className={styles.hint}>Please add the details from SAP.</p>
      <ExtraBatchForm onSubmit={add} isSaving={isSaving} />

      {error && <p className={styles.error} role="alert">{error}</p>}
      <DataTable columns={columns} data={extraBatches} rowKey="n_id" loading={isLoading} searchable={false} emptyText="No operator or inspector details added yet." />

      <ConfirmDialog
        isOpen={entryToDelete !== null}
        title="Delete details"
        message={`Remove the details of batch ${entryToDelete?.s_batch_no ?? ''}?`}
        confirmText="Delete"
        tone="danger"
        loading={isSaving}
        onConfirm={confirmDelete}
        onCancel={() => setEntryToDelete(null)}
      />
    </Panel>
  );
}