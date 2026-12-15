import React, { useMemo, useRef, useState } from 'react';
import { Button, DateField, SearchableSelect, TextField } from '../../../../components/ui';
import { getUserDepartment } from '../../../../services/customer/eightDApi';
import { EMPTY_ACTION_FORM, formatActionDate, toActionForm, validateAction } from '../../utils/correctiveActions';
import { hasErrors } from '../../utils/containment';
import styles from './CorrectiveActionsTab.module.css';

/**
 * One kind of corrective action (Occurrence / Non-Detection) of one root-cause tab:
 * the saved actions as cards and the form to add or edit one.
 */
export default function ActionSection({ kind, rows, employees, canAdd, canEditRow, canDeleteRow, busyKey, targetKey, onSave, onDelete }) {
  const [form, setForm] = useState(EMPTY_ACTION_FORM);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const departmentRequest = useRef(0);
  const isSaving = busyKey === targetKey;

  // A user saved earlier may no longer be in the user list; keep the name selectable.
  const whoOptions = useMemo(() => (form.who && !employees.includes(form.who) ? [form.who, ...employees] : employees), [employees, form.who]);

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleWhoChange = async (event) => {
    const who = event.target.value;
    setField('who', who);
    const request = ++departmentRequest.current;
    try {
      const department = await getUserDepartment(who);
      if (department && request === departmentRequest.current) setField('department', department);
    } catch {
      // The department is a convenience; the user can type it.
    }
  };

  const reset = () => {
    setForm(EMPTY_ACTION_FORM);
    setErrors({});
    setEditing(null);
  };

  const startEdit = (row) => {
    setEditing(row);
    setErrors({});
    setForm(toActionForm(row));
  };

  const submit = async () => {
    const found = validateAction(form);
    setErrors(found);
    if (hasErrors(found)) return;
    if (await onSave(form, editing ?? undefined)) reset();
  };

  const showForm = canAdd || editing !== null;

  return (
    <section className={styles.card} aria-label={kind.title}>
      <header className={styles.cardHeader}>
        <div>
          <h3 className={styles.cardTitle}>{kind.title}</h3>
          <p className={styles.cardHint}>{kind.hint}</p>
        </div>
        <span className={styles.count} aria-label={`${rows.length} actions`}>{rows.length}</span>
      </header>

      <div className={styles.cardBody}>
        {showForm && (
          <div className={[styles.form, editing && styles.editing].filter(Boolean).join(' ')}>
            <TextField className={styles.span2} label="What" name="what" value={form.what} onChange={(e) => setField('what', e.target.value)} multiline rows={2} placeholder="Action to be taken" error={errors.what} disabled={isSaving} required />
            <SearchableSelect label="Who" name="who" value={form.who} onChange={handleWhoChange} options={whoOptions} placeholder="Search or select a user" error={errors.who} disabled={isSaving} required />
            <TextField label="Department" name="department" value={form.department} onChange={(e) => setField('department', e.target.value)} disabled={isSaving} />
            <DateField allowFuture label="When" name="when" value={form.when} onChange={(e) => setField('when', e.target.value)} error={errors.when} disabled={isSaving} required />
            <TextField label="Remarks" name="remarks" value={form.remarks} onChange={(e) => setField('remarks', e.target.value)} disabled={isSaving} />
            <div className={[styles.formActions, styles.span2].join(' ')}>
              <Button variant="primary" size="sm" onClick={submit} loading={isSaving}>{editing ? 'Update action' : 'Add action'}</Button>
              {editing && <Button variant="secondary" size="sm" onClick={reset} disabled={isSaving}>Cancel</Button>}
            </div>
          </div>
        )}

        {rows.length === 0 && <p className={styles.empty}>No actions added yet.</p>}
        {rows.length > 0 && (
          <ul className={styles.list}>
            {rows.map((row) => (
              <li key={row.n_qly_details_no} className={styles.item}>
                <div className={styles.itemMain}>
                  <p className={styles.what}>{row.s_col_1}</p>
                  {row.s_col_2 && <p className={styles.remarks}>{row.s_col_2}</p>}
                  <div className={styles.chips}>
                    <span className={styles.chip}>Who: <strong>{row.s_col_3}</strong></span>
                    {row.s_col_9 && <span className={styles.chip}>Dept: <strong>{row.s_col_9}</strong></span>}
                    <span className={styles.chip}>When: <strong>{formatActionDate(row.s_col_4) || '--'}</strong></span>
                  </div>
                </div>
                <div className={styles.itemActions}>
                  {canEditRow(row) && <Button variant="outline" size="sm" onClick={() => startEdit(row)} disabled={isSaving} aria-label={`Edit action: ${row.s_col_1}`}>Edit</Button>}
                  {canDeleteRow(row) && <Button variant="danger" size="sm" onClick={() => onDelete(row)} aria-label={`Delete action: ${row.s_col_1}`}>Delete</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}