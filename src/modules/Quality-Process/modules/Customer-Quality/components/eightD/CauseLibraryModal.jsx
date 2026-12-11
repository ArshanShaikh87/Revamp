import React, { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { Button, Modal, SelectField, Tabs, TextField, useToast } from '../../../../components/ui';
import { CAUSE_CLASSIFICATIONS, CAUSE_REMARK_MAX_LENGTH, FISHBONE_CATEGORIES } from '../../constants/eightDConstants';
import useCauseLibrary from '../../hooks/useCauseLibrary';
import { hasErrors, isRowChanged, toLibraryRows, toRowForm, validateRow } from '../../utils/causeLibrary';
import { isWhyWhyStarted } from '../../utils/fishbone';
import styles from './CauseLibraryModal.module.css';

/** One cause of the library. A cause whose why-why analysis has started is locked. */
function LibraryRow({ row, canEdit, isLocked, isSaving, onSave }) {
  const [form, setForm] = useState(() => toRowForm(row));
  const [errors, setErrors] = useState({});
  const isSaved = row.status !== '' && !isRowChanged(form, row);

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleSave = () => {
    const found = validateRow(form, row.text);
    setErrors(found);
    if (!hasErrors(found)) onSave(row, form);
  };

  const disabled = !canEdit || isLocked || isSaving;
  return (
    <tr className={isLocked ? styles.lockedRow : undefined}>
      <td className={styles.number}>{row.number}</td>
      <td>
        <input type="checkbox" className={styles.tick} aria-label={`Confirm cause ${row.number}`} checked={form.ticked} onChange={(e) => setField('ticked', e.target.checked)} disabled={disabled} />
        {errors.ticked && <p className={styles.error} role="alert">{errors.ticked}</p>}
      </td>
      <td>
        <p className={styles.cause}>{row.text}</p>
        {isLocked && (
          <p className={styles.lockNote}>
            <Lock size={12} aria-hidden="true" /> Why-Why analysis started for this root cause
          </p>
        )}
      </td>
      <td>
        <TextField size="sm" name={`remark${row.number}`} aria-label={`Validation of cause ${row.number}`} value={form.remark} onChange={(e) => setField('remark', e.target.value)} maxLength={CAUSE_REMARK_MAX_LENGTH} multiline rows={2} error={errors.remark} disabled={disabled} />
      </td>
      <td>
        <SelectField size="sm" name={`status${row.number}`} aria-label={`Status of cause ${row.number}`} value={form.status} onChange={(e) => setField('status', e.target.value)} options={CAUSE_CLASSIFICATIONS} placeholder="Select Type" error={errors.status} disabled={disabled} />
      </td>
      <td>
        {canEdit && (
          <Button size="sm" variant={isSaved || isLocked ? 'secondary' : 'primary'} onClick={handleSave} loading={isSaving} disabled={isLocked || isSaved}>
            {isLocked ? 'Locked' : isSaved ? 'Saved' : 'Save'}
          </Button>
        )}
      </td>
    </tr>
  );
}

function LibraryTable({ rows, causes, categoryLabel, canEdit, savingId, onSave }) {
  if (rows.length === 0) return <p className={styles.note}>No causes in {categoryLabel} yet.</p>;
  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <colgroup>
          <col className={styles.colNumber} />
          <col className={styles.colTick} />
          <col />
          <col />
          <col className={styles.colStatus} />
          <col className={styles.colSave} />
        </colgroup>
        <thead>
          <tr>
            <th>Sr. No.</th>
            <th>Confirm</th>
            <th>Cause</th>
            <th>Validation</th>
            <th>Status</th>
            <th>Save</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            // A reloaded row (new status / remark) starts again from what is saved.
            <LibraryRow
              key={`${row.id}:${row.status}:${row.remark}`}
              row={row}
              canEdit={canEdit}
              isLocked={isWhyWhyStarted(causes, row.text, categoryLabel)}
              isSaving={savingId === row.id}
              onSave={onSave}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Cause library (legacy #cause_lib): every cause of the fishbone, per category, with its validation text and status
 * (primary / secondary / not a root cause). Mounted fresh every time it opens, so it always shows what is saved.
 * extraByCategory gives the remarks typed in "Add more causes" as the starting text of a cause.
 */
export default function CauseLibraryModal({ ncpNo, userId, isShownInReport, extraByCategory, canEdit, onChanged, onClose }) {
  const toast = useToast();
  const [activeKey, setActiveKey] = useState(FISHBONE_CATEGORIES[0].key);
  const { causes, defectType, hasLoaded, error, savingId, saveCause, showInReport, changeShowInReport } = useCauseLibrary({ ncpNo, userId, isShownInReport, toast, onChanged });
  const rowsByCategory = useMemo(() => toLibraryRows(causes, extraByCategory), [causes, extraByCategory]);

  const tabs = FISHBONE_CATEGORIES.map((category, index) => ({
    key: category.key,
    label: category.label,
    content: (
      <LibraryTable
        rows={rowsByCategory[index]}
        causes={causes}
        categoryLabel={category.label}
        canEdit={canEdit}
        savingId={savingId}
        onSave={(row, form) => saveCause(row, category.suffix, form)}
      />
    ),
  }));

  return (
    <Modal isOpen size="xl" title="Cause Library" onClose={onClose} closeOnOverlay={false} closeOnEsc={false} footerActions={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {error && <p className={styles.errorNote} role="alert">{error}</p>}
      {!hasLoaded && !error && <p className={styles.note}>Loading...</p>}
      {hasLoaded && (
        <>
          {defectType && <p className={styles.defect}>Defect Type: <b>{defectType}</b></p>}
          {!canEdit && <p className={styles.note}>The cause library can be changed only by the user who created the notification.</p>}
          {causes.length === 0 ? (
            <p className={styles.errorNote}>No data found. Save the causes in the fishbone first.</p>
          ) : (
            <>
              {canEdit && (
                <label className={styles.report}>
                  <input type="checkbox" checked={showInReport} onChange={(e) => changeShowInReport(e.target.checked)} />
                  <span>Include Cause Library Section in Report</span>
                </label>
              )}
              <Tabs tabs={tabs} activeKey={activeKey} onChange={setActiveKey} />
            </>
          )}
        </>
      )}
    </Modal>
  );
}