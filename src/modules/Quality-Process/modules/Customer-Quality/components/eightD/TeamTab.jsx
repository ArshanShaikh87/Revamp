import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Button, ConfirmDialog, DataTable, Panel, SearchableSelect, TextField, useToast } from '../../../../components/ui';
import { getUserDepartment } from '../../../../services/customer/eightDApi';
import useEightDTeam from '../../hooks/useEightDTeam';
import useEmployeeOptions from '../../hooks/useEmployeeOptions';
import styles from './eightD.module.css';

const EMPTY_FORM = { name: '', department: '', plant: '' };

const buildColumns = (onEdit, onDelete) => [
  { key: 's_user_name', label: 'Name' },
  { key: 's_dept', label: 'Department', render: (row) => row.s_dept || '--' },
  { key: 's_area', label: 'Plant', render: (row) => row.s_area || '--' },
  {
    key: 'action',
    label: 'Action',
    render: (row) => (
      <div className={styles.rowActions}>
        <Button variant="outline" size="sm" onClick={() => onEdit(row)} aria-label={`Edit ${row.s_user_name}`}>Edit</Button>
        <Button variant="danger" size="sm" onClick={() => onDelete(row)} aria-label={`Remove ${row.s_user_name}`}>Delete</Button>
      </div>
    ),
  },
];

/** D1 Create Team (legacy #D1): add, edit and remove the members of the 8D team. */
export default function TeamTab({ ncpNo, userId }) {
  const toast = useToast();
  const { members, isLoading, error, isSaving, save, remove } = useEightDTeam({ ncpNo, userId, toast });
  const { employees, error: employeesError } = useEmployeeOptions();
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [nameError, setNameError] = useState('');
  const [memberToRemove, setMemberToRemove] = useState(null);
  const departmentRequest = useRef(0);

  const startEdit = useCallback((member) => {
    setEditingId(member.n_user_no);
    setNameError('');
    setForm({ name: member.s_user_name ?? '', department: member.s_dept ?? '', plant: member.s_area ?? '' });
  }, []);
  const columns = useMemo(() => buildColumns(startEdit, setMemberToRemove), [startEdit]);

  // A member saved earlier may no longer be in the user list; keep the name selectable while editing.
  const nameOptions = useMemo(() => (form.name && !employees.includes(form.name) ? [form.name, ...employees] : employees), [employees, form.name]);

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleNameChange = async (event) => {
    const name = event.target.value;
    setField('name', name);
    setNameError('');
    const request = ++departmentRequest.current;
    if (!name) return;
    try {
      const department = await getUserDepartment(name);
      // Fill the department only when it is still empty and this is the latest selection.
      if (department && request === departmentRequest.current) setForm((current) => (current.department ? current : { ...current, department }));
    } catch {
      // The department is a convenience; the user can type it.
    }
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setNameError('');
  };

  const submit = async () => {
    if (!form.name) {
      setNameError('Select a team member.');
      return;
    }
    const saved = await save({ name: form.name, department: form.department.trim(), plant: form.plant.trim() }, editingId);
    if (saved) reset();
  };

  const confirmRemove = async () => {
    const removed = await remove(memberToRemove);
    if (removed && memberToRemove.n_user_no === editingId) reset();
    setMemberToRemove(null);
  };

  return (
    <Panel title="Create Team">
      <p className={styles.hint}>
        The team must preferably be multidisciplinary. Due to a varied combination of knowledge, skills and experience, one can look at a problem from different perspectives.
      </p>

      <div className={styles.form}>
        <SearchableSelect label="Name" name="name" value={form.name} onChange={handleNameChange} placeholder="Search or select a user" options={nameOptions} error={nameError} disabled={isSaving} />
        <TextField label="Department" name="department" value={form.department} onChange={(e) => setField('department', e.target.value)} disabled={isSaving} />
        <TextField label="Plant" name="plant" value={form.plant} onChange={(e) => setField('plant', e.target.value)} disabled={isSaving} />
        <div className={styles.formActions}>
          <Button variant="success" onClick={submit} loading={isSaving}>{editingId ? 'Update' : 'Add'}</Button>
          {editingId && <Button variant="secondary" onClick={reset} disabled={isSaving}>Cancel</Button>}
        </div>
      </div>

      {employeesError && <p className={styles.error} role="alert">{employeesError}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <DataTable columns={columns} data={members} rowKey="n_user_no" loading={isLoading} searchable={false} emptyText="No team members added yet." />

      <ConfirmDialog
        isOpen={memberToRemove !== null}
        title="Remove team member"
        message={`Remove ${memberToRemove?.s_user_name ?? ''} from the team?`}
        confirmText="Remove"
        tone="danger"
        loading={isSaving}
        onConfirm={confirmRemove}
        onCancel={() => setMemberToRemove(null)}
      />
    </Panel>
  );
}