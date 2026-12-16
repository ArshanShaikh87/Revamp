import React, { useMemo, useState } from 'react';
import { Button, ConfirmDialog, DateField, Panel, SelectField, TextField, useToast } from '../../../../components/ui';
import useMonitoring from '../../hooks/useMonitoring';
import { actionOptions, EMPTY_MONITORING_FORM, formatMonitoringDate, MONITORING_STATUSES, toMonitoringForm, validateMonitoring } from '../../utils/monitoring';
import { hasErrors, toDateInput } from '../../utils/containment';
import styles from './MonitoringTab.module.css';

const PANEL_TITLE = 'MONITORING EFFECTIVENESS OF CORRECTIVE ACTIONS';

/**
 * D6 Monitoring Effectiveness of Corrective Actions (legacy #6): one record per check of a D5 action, with the date it was
 * implemented, the result, the review date and the status. Only the main user (creator of the notification) adds, edits and deletes.
 */
export default function MonitoringTab({ ncpNo, userId, canEdit, isActive }) {
  const toast = useToast();
  const { actions, records, isMainUser, error, ready, busyKey, save, remove } = useMonitoring({ ncpNo, userId, toast, isActive  });
  const [form, setForm] = useState(EMPTY_MONITORING_FORM);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [rowToDelete, setRowToDelete] = useState(null);
  const options = useMemo(() => actionOptions(actions), [actions]);

  if (!ready) {
    return (
      <Panel title={PANEL_TITLE} className={styles.panelWide}>
        <p className={error ? styles.error : styles.note} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>
      </Panel>
    );
  }

  const canManage = canEdit && isMainUser;
  const isSaving = busyKey === 'save';

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  // Choosing an action fills its target date (legacy getTargetDate).
  const handleActionChange = (event) => {
    const actionId = event.target.value;
    const action = actions.find((item) => String(item.s_col_7) === actionId);
    setForm((current) => ({ ...current, actionId, targetDate: toDateInput(action?.tdate) }));
    setErrors((current) => ({ ...current, actionId: '' }));
  };

  const reset = () => {
    setForm(EMPTY_MONITORING_FORM);
    setErrors({});
    setEditing(null);
  };

  const startEdit = (row) => {
    setEditing(row);
    setErrors({});
    setForm(toMonitoringForm(row));
  };

  const submit = async () => {
    const found = validateMonitoring(form);
    setErrors(found);
    if (hasErrors(found)) return;
    if (await save(form, editing ?? undefined)) reset();
  };

  const confirmDelete = async () => {
    await remove(rowToDelete);
    setRowToDelete(null);
  };

  return (
    <Panel title={PANEL_TITLE} className={styles.panelWide}>
      <p className={styles.tagline}>Define and implement permanent fixes to avoid occurrence.</p>
      {!canEdit && <p className={styles.note}>This notification is not in 8D progress, so it cannot be edited.</p>}
      {canEdit && !isMainUser && <p className={styles.note}>Only the creator of this notification can add or change monitoring records.</p>}
      {options.length === 0 && <p className={styles.note}>No corrective actions were added in D5 yet, so there is nothing to monitor.</p>}

      {canManage && (
        <div className={[styles.form, editing && styles.editing].filter(Boolean).join(' ')}>
          <SelectField
            className={styles.span2}
            label="Corrective action taken"
            name="actionId"
            value={form.actionId}
            onChange={handleActionChange}
            options={options}
            placeholder="Select corrective action"
            error={errors.actionId}
            disabled={isSaving || editing !== null}
            required
          />
          <DateField allowFuture label="Target date" name="targetDate" value={form.targetDate} onChange={() => {}} disabled />
          <DateField allowFuture label="Actual implementation date" name="implementedOn" value={form.implementedOn} onChange={(e) => setField('implementedOn', e.target.value)} disabled={isSaving} />
          <TextField label="Result of action" name="result" value={form.result} onChange={(e) => setField('result', e.target.value)} disabled={isSaving} />
          <DateField allowFuture label="Date of review" name="reviewDate" value={form.reviewDate} onChange={(e) => setField('reviewDate', e.target.value)} disabled={isSaving} />
          <SelectField label="Status" name="status" value={form.status} onChange={(e) => setField('status', e.target.value)} options={MONITORING_STATUSES} disabled={isSaving} />
          <div className={styles.formActions}>
            <Button variant="primary" size="sm" onClick={submit} loading={isSaving}>{editing ? 'Update record' : 'Add record'}</Button>
            {editing && <Button variant="secondary" size="sm" onClick={reset} disabled={isSaving}>Cancel</Button>}
          </div>
        </div>
      )}

      {records.length === 0 && <p className={styles.empty}>No monitoring records added yet.</p>}
      {records.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Corrective Action Taken</th>
                <th>Target Date</th>
                <th>Actual Implementation Date</th>
                <th>Result of Action</th>
                <th>Date of Review</th>
                <th>Status</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((row) => (
                <tr key={row.n_qly_details_no}>
                  <td data-label="Corrective Action" className={styles.whatCell}>{row.s_col_1}</td>
                  <td data-label="Target Date" className={styles.nowrap}>{formatMonitoringDate(row.s_col_2) || '--'}</td>
                  <td data-label="Implemented On" className={styles.nowrap}>{formatMonitoringDate(row.s_col_3) || '--'}</td>
                  <td data-label="Result" className={styles.resultCell}>{row.s_col_4 || '--'}</td>
                  <td data-label="Review Date" className={styles.nowrap}>{formatMonitoringDate(row.s_col_5) || '--'}</td>
                  <td data-label="Status"><span className={[styles.status, row.s_col_6 === 'Pending' && styles.statusPending].filter(Boolean).join(' ')}>{row.s_col_6 || '--'}</span></td>
                  {canManage && (
                    <td data-label="Action">
                      <div className={styles.itemActions}>
                        <Button variant="outline" size="sm" onClick={() => startEdit(row)} disabled={isSaving} aria-label={`Edit record: ${row.s_col_1}`}>Edit</Button>
                        <Button variant="danger" size="sm" onClick={() => setRowToDelete(row)} aria-label={`Delete record: ${row.s_col_1}`}>Delete</Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={rowToDelete !== null}
        title="Delete record"
        message="Delete this monitoring record?"
        confirmText="Delete"
        tone="danger"
        loading={busyKey !== null && busyKey.startsWith('delete:')}
        onConfirm={confirmDelete}
        onCancel={() => setRowToDelete(null)}
      />
    </Panel>
  );
}