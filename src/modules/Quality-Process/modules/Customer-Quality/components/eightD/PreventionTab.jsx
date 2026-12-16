
import React, { useMemo, useRef, useState } from 'react';
import {Button, ConfirmDialog, DateField,
  Panel,
  SearchableSelect,
  TextField,
  useToast,
} from '../../../../components/ui';
import {
  getUserDepartment,
  preventionFileUrl,
} from '../../../../services/customer/eightDApi';
import useEmployeeOptions from '../../hooks/useEmployeeOptions';
import usePrevention from '../../hooks/usePrevention';
import { hasErrors, isSameUser } from '../../utils/containment';
import {
  EMPTY_PREVENTION_FORM,
  formatPreventionDate,
  isImageFile,
  toPreventionForm,
  validatePrevention,
} from '../../utils/prevention';
import styles from './PreventionTab.module.css';

const PANEL_TITLE = 'PREVENTION';
const FILE_TYPES = '.jpg,.jpeg,.png,.pdf,.doc,.docx';

/**
 * D7 Prevention (legacy #7A):
 * What will be changed to avoid recurrence,
 * with supporting attachments.
 */
export default function PreventionTab({
  ncpNo,
  userId,
  canEdit,
  detail,
  complaintStatus,
  isActive,
}) {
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

  const {
    actions,
    files,
    isMainUser,
    error,
    ready,
    busyKey,
    save,
    remove,
    upload,
    removeFile,
  } = usePrevention({
    ncpNo,
    userId,
    mailContext,
    toast,
    isActive,
  });

  const { employees, error: employeesError } = useEmployeeOptions();

  const [form, setForm] = useState(EMPTY_PREVENTION_FORM);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [rowToDelete, setRowToDelete] = useState(null);
  const [fileToDelete, setFileToDelete] = useState(null);

  const [description, setDescription] = useState('');
  const [inputKey, setInputKey] = useState(0);

  // Attachment upload form state
  const [attachOpen, setAttachOpen] = useState(false);
  const [chosen, setChosen] = useState([]);

  const fileInput = useRef(null);
  const departmentRequest = useRef(0);

  // Keep previously saved users selectable.
  const whoOptions = useMemo(
    () =>
      form.who && !employees.includes(form.who)
        ? [form.who, ...employees]
        : employees,
    [employees, form.who]
  );

  if (!ready) {
    return (
      <Panel title={PANEL_TITLE} className={styles.panelWide}>
        <p
          className={error ? styles.error : styles.note}
          role={error ? 'alert' : undefined}
        >
          {error || 'Loading...'}
        </p>
      </Panel>
    );
  }

  const isSaving = busyKey === 'save';
  const isUploading = busyKey === 'upload';

  const canAdd = canEdit && isMainUser;

  const canEditRow = (row) =>
    canEdit && (isMainUser || isSameUser(row.s_col_3, userId));

  const canDeleteRow = () => canEdit && isMainUser;

  const showForm = canAdd || editing !== null;

  const showActions = actions.some(
    (row) => canEditRow(row) || canDeleteRow()
  );

  const setField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: '',
    }));
  };

  const handleWhoChange = async (event) => {
    const who = event.target.value;
    setField('who', who);

    const request = ++departmentRequest.current;

    try {
      const department = await getUserDepartment(who);

      if (department && request === departmentRequest.current) {
        setField('department', department);
      }
    } catch {
      // The department is a convenience; the user can type it.
    }
  };

  const reset = () => {
    setForm(EMPTY_PREVENTION_FORM);
    setErrors({});
    setEditing(null);
  };

  const startEdit = (row) => {
    setEditing(row);
    setErrors({});
    setForm(toPreventionForm(row));
  };

  const submit = async () => {
    const found = validatePrevention(form);

    setErrors(found);

    if (hasErrors(found)) return;

    if (await save(form, editing ?? undefined)) {
      reset();
    }
  };

  // Upload selected attachments.
  const submitFiles = async () => {
    const selected = Array.from(fileInput.current?.files ?? []);

    if (selected.length === 0) {
      toast.error('Please select a file first.');
      return;
    }

    if (await upload(selected, description)) {
      setDescription('');
      setChosen([]);
      setInputKey((key) => key + 1);
      setAttachOpen(false);
    }
  };

  return (
    <Panel title={PANEL_TITLE} className={styles.panelWide}>
      <p className={styles.tagline}>
        Modify the HMP systems, SPP, SRD, SOP to prevent recurrence of this
        and all similar problems.
      </p>

      {!canEdit && (
        <p className={styles.note}>
          This notification is not in 8D progress, so it cannot be edited.
        </p>
      )}

      {canEdit && !isMainUser && (
        <p className={styles.note}>
          You can update only the actions assigned to you.
        </p>
      )}

      {employeesError && (
        <p className={styles.error} role="alert">
          {employeesError}
        </p>
      )}

      {/* Prevention action form */}
      {showForm && (
  <div className={[styles.form, editing && styles.editing].filter(Boolean).join(' ')}>
    <TextField className={styles.span2} label="What" name="what" value={form.what} onChange={(e) => setField('what', e.target.value)} multiline rows={2} placeholder="Eg. Include foreign particle risk in PFMEA and update control plan" error={errors.what} disabled={isSaving} required />
    <SearchableSelect label="Who" name="who" value={form.who} onChange={handleWhoChange} options={whoOptions} placeholder="Search or select a user" error={errors.who} disabled={isSaving} required />
    <TextField label="Department" name="department" value={form.department} onChange={(e) => setField('department', e.target.value)} disabled={isSaving} />
    <DateField allowFuture label="When" name="when" value={form.when} onChange={(e) => setField('when', e.target.value)} error={errors.when} disabled={isSaving} required />
    <TextField label="Remarks" name="remarks" value={form.remarks} onChange={(e) => setField('remarks', e.target.value)} placeholder="Eg. Ensure control plan for further production" error={errors.remarks} disabled={isSaving} required />
    <div className={styles.formActions}>
      <Button variant="primary" size="sm" onClick={submit} loading={isSaving}>{editing ? 'Update action' : 'Add action'}</Button>
      {editing && <Button variant="secondary" size="sm" onClick={reset} disabled={isSaving}>Cancel</Button>}
    </div>
  </div>
)}

      {/* Prevention actions table */}
      {actions.length === 0 && (
        <p className={styles.empty}>No actions added yet.</p>
      )}

      {actions.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>What</th>
                <th>Who</th>
                <th>Department</th>
                <th>When</th>
                <th>Remarks</th>
                {showActions && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {actions.map((row) => (
                <tr key={row.n_qly_details_no}>
                  <td data-label="What" className={styles.whatCell}>
                    {row.s_col_2}
                  </td>

                  <td data-label="Who">{row.s_col_3}</td>

                  <td data-label="Department">
                    {row.s_col_9 || '--'}
                  </td>

                  <td data-label="When" className={styles.nowrap}>
                    {formatPreventionDate(row.s_col_4) || '--'}
                  </td>

                  <td data-label="Remarks" className={styles.remarksCell}>
                    {row.s_col_5 || '--'}
                  </td>

                  {showActions && (
                    <td data-label="Action">
                      <div className={styles.itemActions}>
                        {canEditRow(row) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => startEdit(row)}
                            disabled={isSaving}
                            aria-label={`Edit action: ${row.s_col_2}`}
                          >
                            Edit
                          </Button>
                        )}

                        {canDeleteRow(row) && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setRowToDelete(row)}
                            aria-label={`Delete action: ${row.s_col_2}`}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Attachments section */}
      <section
        className={styles.attachments}
        aria-label="Attachments"
      >
        <header className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Attachments</h3>

          <span
            className={styles.count}
            aria-label={`${files.length} files`}
          >
            {files.length}
          </span>

          {canAdd && (
            <div className={styles.sectionActions}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAttachOpen((open) => !open)}
                aria-expanded={attachOpen}
                aria-controls="d7-attach-form"
              >
                {attachOpen ? 'Close' : 'Select attachments'}
              </Button>
            </div>
          )}

          <p className={styles.sectionHint}>
            Images and documents (jpg, png, pdf, doc, docx) that show what
            was changed.
          </p>
        </header>

        {/* Attachment upload form */}
        {canAdd && attachOpen && (
          <div
            id="d7-attach-form"
            className={styles.uploadForm}
          >
            <div className={styles.fileField}>
              <span className={styles.fileLabel}>File</span>

              <label className={styles.filePicker}>
                <span className={styles.fileButton}>
                  Choose files
                </span>

                <span
                  className={[
                    styles.fileNames,
                    chosen.length > 0 && styles.fileNamesSelected,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {chosen.length === 0
                    ? 'No file chosen'
                    : chosen.length === 1
                      ? chosen[0]
                      : `${chosen.length} files selected`}
                </span>

                <input
                  key={inputKey}
                  ref={fileInput}
                  type="file"
                  multiple
                  accept={FILE_TYPES}
                  disabled={isUploading}
                  className={styles.fileInput}
                  onChange={(e) =>
                    setChosen(
                      Array.from(e.target.files ?? []).map(
                        (file) => file.name
                      )
                    )
                  }
                />
              </label>
            </div>

            <TextField
              label="Description"
              name="d7_description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isUploading}
            />

            <div className={styles.formActions}>
              <Button
                variant="primary"
                size="sm"
                onClick={submitFiles}
                loading={isUploading}
              >
                Upload
              </Button>
            </div>
          </div>
        )}

        {files.length === 0 && (
          <p className={styles.empty}>
            No attachments added yet.
          </p>
        )}

        {files.length > 0 && (
          <div className={styles.tableWrap}>
            {/* Original files table implementation was not included
                in the supplied code. Keep your existing files table here. */}
          </div>
        )}
      </section>

      {/* Delete action confirmation */}
      <ConfirmDialog
        isOpen={rowToDelete !== null}
        title="Delete action"
        message="Delete this prevention action?"
        confirmText="Delete"
        tone="danger"
        loading={busyKey !== null && busyKey.startsWith('delete:')}
        onConfirm={async () => {
          await remove(rowToDelete);
          setRowToDelete(null);
        }}
        onCancel={() => setRowToDelete(null)}
      />

      {/* Delete attachment confirmation */}
      <ConfirmDialog
        isOpen={fileToDelete !== null}
        title="Delete file"
        message="Delete this attachment?"
        confirmText="Delete"
        tone="danger"
        loading={busyKey !== null && busyKey.startsWith('file:')}
        onConfirm={async () => {
          await removeFile(fileToDelete);
          setFileToDelete(null);
        }}
        onCancel={() => setFileToDelete(null)}
      />
    </Panel>
  );
}
