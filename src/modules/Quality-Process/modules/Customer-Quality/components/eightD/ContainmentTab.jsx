import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, DateField, Panel, SearchableSelect, TextField, useToast } from '../../../../components/ui';
import { getUserDepartment } from '../../../../services/customer/eightDApi';
import { CONTAINMENT_ACTIONS } from '../../constants/eightDConstants';
import useContainmentActions from '../../hooks/useContainmentActions';
import useEmployeeOptions from '../../hooks/useEmployeeOptions';
import { hasErrors, isRowChanged, isSameUser, toRowForm, validateRow } from '../../utils/containment';
import styles from './ContainmentTab.module.css';

const NEXT_BLOCK_MESSAGE = 'Please click "Trigger Mail" to notify the assigned users before going to the next step.';

function ContainmentRow({ number, action, saved, canEditRow, employees, isSaving, onSave }) {
  const [form, setForm] = useState(() => toRowForm(saved));
  const [errors, setErrors] = useState({});
  const departmentRequest = useRef(0);
  const isSaved = Boolean(saved) && !isRowChanged(form, saved);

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
      // The department belongs to the chosen user; ignore the answer when another user was chosen meanwhile.
      if (department && request === departmentRequest.current) setField('department', department);
    } catch {
      // The department is a convenience; the user can type it.
    }
  };

  const handleSave = () => {
    const found = validateRow(form);
    setErrors(found);
    if (!hasErrors(found)) onSave(action, form, saved);
  };

  return (
    <tr>
      <td className={styles.number}>{number}</td>
      <td>{action.what}</td>
      <td>
        <DateField size="sm" name="when" aria-label={`When, action ${number}`} value={form.when} onChange={(e) => setField('when', e.target.value)} error={errors.when} disabled={!canEditRow || isSaving} />
      </td>
      <td>
        <SearchableSelect size="sm" name="who" ariaLabel={`Who, action ${number}`} value={form.who} onChange={handleWhoChange} options={whoOptions} placeholder="Search or select a user" error={errors.who} disabled={!canEditRow || isSaving} />
      </td>
      <td>
        <TextField size="sm" name="department" aria-label={`Department, action ${number}`} value={form.department} onChange={(e) => setField('department', e.target.value)} placeholder="Department" disabled={!canEditRow || isSaving} />
      </td>
      <td>
        <TextField size="sm" name="remarks" aria-label={`Remarks, action ${number}`} value={form.remarks} onChange={(e) => setField('remarks', e.target.value)} placeholder={action.placeholder} multiline rows={2} disabled={!canEditRow || isSaving} />
      </td>
      <td>
        <Button size="sm" variant={isSaved ? 'success' : 'primary'} onClick={handleSave} loading={isSaving} disabled={!canEditRow || isSaved}>
          {isSaved ? 'Saved' : 'Save'}
        </Button>
      </td>
    </tr>
  );
}

/**
 * D3 Containment Action / Short Term Action (legacy #3).
 * The user who created the notification (main user) can edit every row and mails the assigned users;
 * other users can edit only the rows assigned to them. onNextBlockChange(message) tells the page when "Next" must wait.
 */
export default function ContainmentTab({ ncpNo, userId, canEdit, detail, complaintStatus, onNextBlockChange }) {
  const toast = useToast();
  const mailContext = useMemo(
    () => ({
      complaintStatus,
      productName: detail?.s_compl_on_mat_desc,
      complaintDescription: `${detail?.s_damage_code ?? ''} : ${detail?.s_damage_code_desc ?? ''}`,
      customerName: detail?.s_cust_name,
    }),
    [complaintStatus, detail]
  );
  const { record, savedByKey, assignedUsers, isMailSent, error, savingKey, isMailing, saveRow, sendMail } = useContainmentActions({ ncpNo, userId, mailContext, toast });
  const { employees, error: employeesError } = useEmployeeOptions();

  const createdBy = record?.s_created_by;
  const isMainUser = !createdBy || isSameUser(createdBy, userId);
  const mailRequired = canEdit && isMainUser && assignedUsers.length > 0 && !isMailSent;

  useEffect(() => {
    onNextBlockChange?.(mailRequired ? NEXT_BLOCK_MESSAGE : '');
    return () => onNextBlockChange?.('');
  }, [mailRequired, onNextBlockChange]);

  if (!record) {
    return (
      <Panel title="CONTAINMENT ACTION / SHORT TERM ACTION">
        <p className={error ? styles.error : styles.note} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>
      </Panel>
    );
  }

  return (
    <Panel title="CONTAINMENT ACTION / SHORT TERM ACTION">
      <p className={styles.tagline}>It may be necessary to implement temporary fixes to isolate problem from any customer.</p>

      {!canEdit && <p className={styles.note}>This notification is not in 8D progress, so it cannot be edited.</p>}
      {canEdit && !isMainUser && <p className={styles.note}>You can update only the actions assigned to you.</p>}
      {employeesError && <p className={styles.error} role="alert">{employeesError}</p>}

      {canEdit && isMainUser && (
        <div className={styles.toolbar}>
          <Button variant="primary" onClick={sendMail} loading={isMailing} disabled={assignedUsers.length === 0}>Trigger Mail</Button>
          <span className={styles.toolbarNote}>
            {assignedUsers.length === 0 && 'Save at least one action with a Who to send the mail.'}
            {assignedUsers.length > 0 && isMailSent && 'Mail already sent to the assigned users.'}
            {assignedUsers.length > 0 && !isMailSent && 'Notify the assigned users before going to the next step.'}
          </span>
        </div>
      )}

      <div className={styles.scroll}>
        <table className={styles.table}>
          <colgroup>
            <col className={styles.colNumber} />
            <col className={styles.colWhat} />
            <col className={styles.colWhen} />
            <col className={styles.colWho} />
            <col className={styles.colDepartment} />
            <col />
            <col className={styles.colSave} />
          </colgroup>
          <thead>
            <tr>
              <th>Sr.No.</th>
              <th>What</th>
              <th>When</th>
              <th>Who</th>
              <th>Department</th>
              <th>Remarks</th>
              <th>Save</th>
            </tr>
          </thead>
          <tbody>
            {CONTAINMENT_ACTIONS.map((action, index) => {
              const saved = savedByKey.get(action.key);
              return (
                <ContainmentRow
                  key={`${action.key}:${saved?.n_qly_details_no ?? 'new'}`}
                  number={index + 1}
                  action={action}
                  saved={saved}
                  canEditRow={canEdit && (isMainUser || isSameUser(saved?.s_col_3, userId))}
                  employees={employees}
                  isSaving={savingKey === action.key}
                  onSave={saveRow}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}