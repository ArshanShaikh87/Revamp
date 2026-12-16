import React, { useMemo, useState } from 'react';
import { Button, ConfirmDialog, DateField, Panel, SearchableSelect, SelectField, TextField, useToast } from '../../../../components/ui';
import useEmployeeOptions from '../../hooks/useEmployeeOptions';
import useReview from '../../hooks/useReview';
import { hasErrors } from '../../utils/containment';
import { withSavedValue } from '../../utils/problemAwareness';
import { EMPTY_REVIEW_FORM, formatReviewDate, REVIEW_PLANS, toReviewForm, validateReview } from '../../utils/review';
import styles from './ReviewTab.module.css';

const PANEL_TITLE = 'REVIEW - DOCUMENTS / SYSTEMS';

/**
 * Review - Documents / Systems (legacy #7B): which QMS documents (SRD, SPP, SOP ...) are reviewed because of this problem,
 * who is responsible and when. Only the main user (creator of the notification) adds, edits and deletes.
 */
export default function ReviewTab({ ncpNo, userId, canEdit, isActive }) {
  const toast = useToast();
  const { records, isMainUser, error, ready, busyKey, save, remove } = useReview({ ncpNo, userId, toast, isActive });
  const { employees, error: employeesError } = useEmployeeOptions();
  const [form, setForm] = useState(EMPTY_REVIEW_FORM);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [rowToDelete, setRowToDelete] = useState(null);

  const plans = useMemo(() => withSavedValue(REVIEW_PLANS, form.plan), [form.plan]);
  // A user saved earlier may no longer be in the user list; keep the name selectable.
  const responsibleOptions = useMemo(() => (form.responsible && !employees.includes(form.responsible) ? [form.responsible, ...employees] : employees), [employees, form.responsible]);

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

  const reset = () => {
    setForm(EMPTY_REVIEW_FORM);
    setErrors({});
    setEditing(null);
  };

  const startEdit = (row) => {
    setEditing(row);
    setErrors({});
    setForm(toReviewForm(row));
  };

  const submit = async () => {
    const found = validateReview(form);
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
      <p className={styles.tagline}>List the documents and systems (SRD, STP, SPP, SOP, HMP, SAP controls ...) that are reviewed to prevent this problem from coming back.</p>
      {!canEdit && <p className={styles.note}>This notification is not in 8D progress, so it cannot be edited.</p>}
      {canEdit && !isMainUser && <p className={styles.note}>Only the creator of this notification can add or change review records.</p>}
      {employeesError && <p className={styles.error} role="alert">{employeesError}</p>}

      {canManage && (
        <div className={[styles.form, editing && styles.editing].filter(Boolean).join(' ')}>
          <TextField className={styles.span2} label="Review details" name="details" value={form.details} onChange={(e) => setField('details', e.target.value)} multiline rows={2} disabled={isSaving} />
          <SelectField label="Plans" name="plan" value={form.plan} onChange={(e) => setField('plan', e.target.value)} options={plans} placeholder="Select QMS document" error={errors.plan} disabled={isSaving} required />
          <SearchableSelect label="Responsible" name="responsible" value={form.responsible} onChange={(e) => setField('responsible', e.target.value)} options={responsibleOptions} placeholder="Search or select a user" error={errors.responsible} disabled={isSaving} required />
          <DateField allowFuture label="Plan date" name="planDate" value={form.planDate} onChange={(e) => setField('planDate', e.target.value)} error={errors.planDate} disabled={isSaving} required />
          <DateField allowFuture label="Actual date" name="actualDate" value={form.actualDate} onChange={(e) => setField('actualDate', e.target.value)} error={errors.actualDate} disabled={isSaving} required />
          <TextField label="Status" name="status" value={form.status} onChange={(e) => setField('status', e.target.value)} error={errors.status} disabled={isSaving} required />
          <div className={styles.formActions}>
            <Button variant="primary" size="sm" onClick={submit} loading={isSaving}>{editing ? 'Update record' : 'Add record'}</Button>
            {editing && <Button variant="secondary" size="sm" onClick={reset} disabled={isSaving}>Cancel</Button>}
          </div>
        </div>
      )}

      {records.length === 0 && <p className={styles.empty}>No review records added yet.</p>}
      {records.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Plans</th>
                <th>Review Details</th>
                <th>Responsible</th>
                <th>Plan Date</th>
                <th>Actual Date</th>
                <th>Status</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((row) => (
                <tr key={row.n_qly_details_no}>
                  <td data-label="Plans" className={styles.whatCell}>{row.s_col_1}</td>
                  <td data-label="Review Details" className={styles.remarksCell}>{row.s_reviw_detail || '--'}</td>
                  <td data-label="Responsible">{row.s_col_2}</td>
                  <td data-label="Plan Date" className={styles.nowrap}>{formatReviewDate(row.s_col_3) || '--'}</td>
                  <td data-label="Actual Date" className={styles.nowrap}>{formatReviewDate(row.s_col_4) || '--'}</td>
                  <td data-label="Status">{row.s_col_5 || '--'}</td>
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
        message="Delete this review record?"
        confirmText="Delete"
        tone="danger"
        loading={busyKey !== null && busyKey.startsWith('delete:')}
        onConfirm={confirmDelete}
        onCancel={() => setRowToDelete(null)}
      />
    </Panel>
  );
}