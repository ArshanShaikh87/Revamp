import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, ConfirmDialog, DataTable, Panel, SelectField, TextField, useToast } from '../../../../components/ui';
import { SFA_ANSWERS, SFA_WHY_LEVELS } from '../../constants/eightDConstants';
import useSystematicFailure from '../../hooks/useSystematicFailure';
import { getNextBlock, getWhyHeading, isWhyRequired, nextWhyLevel, planAnswerChange, validateWhy } from '../../utils/systematicFailure';
import ChoiceGroup from '../approval/ChoiceGroup';
import shared from './eightD.module.css';
import styles from './SystematicFailureTab.module.css';

const YES_NO = [
  { value: SFA_ANSWERS.YES, label: 'Yes' },
  { value: SFA_ANSWERS.NO, label: 'No' },
];

const buildColumns = (canEdit, onEdit, onDelete) => [
  { key: 's_col_1', label: 'Why Level' },
  { key: 's_col_2', label: 'Description', render: (row) => <span className={styles.description}>{row.s_col_2}</span> },
  ...(canEdit
    ? [{
        key: 'action',
        label: 'Action',
        render: (row) => (
          <div className={shared.rowActions}>
            <Button variant="outline" size="sm" onClick={() => onEdit(row)} aria-label={`Edit ${row.s_col_1}`}>Edit</Button>
            <Button variant="danger" size="sm" onClick={() => onDelete(row)} aria-label={`Delete ${row.s_col_1}`}>Delete</Button>
          </div>
        ),
      }]
    : []),
];

/** Why-why analysis of the SFA: why there is no standard, or why it is not followed. */
function WhySection({ answers, whys, canEdit, isSaving, onSave, onRemove }) {
  const [form, setForm] = useState({ level: '', description: '' }); // level '' = the next free level
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [whyToRemove, setWhyToRemove] = useState(null);
  const level = form.level || nextWhyLevel(whys);

  const reset = () => {
    setForm({ level: '', description: '' });
    setEditingId(null);
    setError('');
  };

  const startEdit = useCallback((why) => {
    setEditingId(why.n_qly_details_no);
    setForm({ level: why.s_col_1 || '', description: why.s_col_2 || '' });
    setError('');
  }, []);

  const submit = async () => {
    const message = validateWhy({ level, description: form.description }, whys, editingId);
    setError(message);
    if (message) return;
    if (await onSave({ level, description: form.description }, editingId)) reset();
  };

  const confirmRemove = async () => {
    const why = whyToRemove;
    setWhyToRemove(null);
    if (await onRemove(why.n_qly_details_no) && String(editingId) === String(why.n_qly_details_no)) reset();
  };

  const columns = useMemo(() => buildColumns(canEdit, startEdit, setWhyToRemove), [canEdit, startEdit]);

  return (
    <div className={styles.whyPanel}>
      <h4 className={styles.whyHeading}>Why-Why Analysis <small>({getWhyHeading(answers)})</small></h4>
      <div className={styles.whyBody}>
        {canEdit && (
          <div className={styles.whyForm}>
            <SelectField label="Why Level" name="sfa_why_level" value={level} onChange={(e) => setForm((current) => ({ ...current, level: e.target.value }))} options={SFA_WHY_LEVELS} disabled={isSaving} />
            <TextField label="Description" name="sfa_why_desc" value={form.description} onChange={(e) => { setForm((current) => ({ ...current, description: e.target.value })); setError(''); }} placeholder="Enter why description..." multiline rows={2} error={error} disabled={isSaving} />
            <div className={shared.formActions}>
              <Button variant="success" onClick={submit} loading={isSaving}>{editingId ? 'Update' : 'Save'}</Button>
              {editingId && <Button variant="secondary" onClick={reset} disabled={isSaving}>Cancel</Button>}
            </div>
          </div>
        )}
        <DataTable columns={columns} data={whys} rowKey="n_qly_details_no" searchable={false} emptyText="No Why records yet. Enter a description above and click Save." />
      </div>

      <ConfirmDialog
        isOpen={whyToRemove !== null}
        title="Delete Why"
        message="Delete this Why record?"
        confirmText="Delete"
        tone="danger"
        loading={isSaving}
        onConfirm={confirmRemove}
        onCancel={() => setWhyToRemove(null)}
      />
    </div>
  );
}

/**
 * Systematic Failure Assessment (legacy #SFA, "Standard & Adherence Check"): is there a standard for the cause, and is it followed?
 * Each answer is saved as soon as it is chosen (like the legacy page). onNextBlockChange(message) tells the page when "Next" must wait.
 */
export default function SystematicFailureTab({ ncpNo, canEdit, onNextBlockChange }) {
  const toast = useToast();
  const { hasLoaded, error, answers, whys, isSaving, saveAnswers, saveWhy, removeWhy } = useSystematicFailure({ ncpNo, toast });
  const [pendingChange, setPendingChange] = useState(null); // an answer change that waits for the user's confirmation
  const nextBlock = hasLoaded && canEdit ? getNextBlock(answers, whys) : '';

  useEffect(() => {
    onNextBlockChange?.(nextBlock);
    return () => onNextBlockChange?.('');
  }, [nextBlock, onNextBlockChange]);

  const applyChange = (plan) => saveAnswers(plan.next, { clearWhys: plan.clearsWhys });

  const changeAnswer = (field, value) => {
    const plan = planAnswerChange(answers, field, value, whys);
    if (plan.confirm) setPendingChange(plan);
    else applyChange(plan);
  };

  const confirmChange = () => {
    const plan = pendingChange;
    setPendingChange(null);
    applyChange(plan);
  };

  const saveAssessment = () => {
    if (!answers.q1) {
      toast.error('Please answer Q1 first.');
      return;
    }
    saveAnswers(answers, { successMessage: 'Systematic Failure Assessment saved successfully.' });
  };

  const isLocked = !canEdit || isSaving;
  return (
    <Panel title="SYSTEMATIC FAILURE ASSESSMENT">
      <p className={styles.tagline}>(Standard &amp; Adherence Check)</p>
      {!hasLoaded && <p className={error ? shared.error : shared.hint} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>}
      {hasLoaded && (
        <>
          <ChoiceGroup label="Q1) Do you have a standard in place to control the identified cause?" name="sfa_q1" options={YES_NO} value={answers.q1} onChange={(value) => changeAnswer('q1', value)} disabled={isLocked} />
          {answers.q1 === SFA_ANSWERS.YES && (
            <ChoiceGroup label="Q2) Is the standard being followed?" name="sfa_q2" options={YES_NO} value={answers.q2} onChange={(value) => changeAnswer('q2', value)} disabled={isLocked} />
          )}
          {isWhyRequired(answers) && <WhySection answers={answers} whys={whys} canEdit={canEdit} isSaving={isSaving} onSave={saveWhy} onRemove={removeWhy} />}

          {canEdit && (
            <div className={shared.actions}>
              <Button variant="primary" onClick={saveAssessment} loading={isSaving}>Save Assessment</Button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={pendingChange !== null}
        title="Change answer"
        message={pendingChange?.confirm ?? ''}
        confirmText="Continue"
        tone="danger"
        onConfirm={confirmChange}
        onCancel={() => setPendingChange(null)}
      />
    </Panel>
  );
}