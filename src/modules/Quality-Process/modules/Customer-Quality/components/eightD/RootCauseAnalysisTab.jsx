import React, { useEffect, useMemo, useState } from 'react';
import { Button, ConfirmDialog, DataTable, Panel, SelectField, Tabs, TextField, useToast } from '../../../../components/ui';
import { RCA_KINDS, RCA_WHY_NUMBERS } from '../../constants/eightDConstants';
import useWhyAnalysis from '../../hooks/useWhyAnalysis';
import { getCauseLabel, getContribution, getWhys, nextWhyNumber } from '../../utils/rootCauseAnalysis';
import shared from './eightD.module.css';
import styles from './RootCauseAnalysisTab.module.css';

const KIND_TITLES = {
  [RCA_KINDS.OCCURRENCE]: 'OCCURRENCE WHY-WHY ANALYSIS',
  [RCA_KINDS.NON_DETECTION]: 'NON-DETECTION WHY-WHY ANALYSIS',
};
const WHY_OPTIONS = RCA_WHY_NUMBERS.map((number) => ({ value: String(number), label: `Why ${number}` }));

/** The whys of one root cause for one kind (occurrence / non-detection): a small form and the saved whys. */
function WhyBlock({ row, kind, canEdit, isSaving, onSave, onRemove }) {
  const whys = useMemo(() => getWhys(row, kind), [row, kind]);
  const [form, setForm] = useState({ number: '', description: '' }); // number '' = the next free why
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const number = form.number || String(nextWhyNumber(row, kind) || '');
  const contribution = kind === RCA_KINDS.OCCURRENCE ? getContribution(row) : null;

  const reset = () => {
    setForm({ number: '', description: '' });
    setEditing(false);
    setError('');
  };

  const startEdit = (why) => {
    setForm({ number: String(why.number), description: why.description });
    setEditing(true);
    setError('');
  };

  const submit = async () => {
    const message = !number ? 'Please select a Why analysis before saving.' : !form.description.trim() ? 'Please enter the Why description before saving.' : '';
    setError(message);
    if (message) return;
    if (await onSave(row, kind, { number: Number(number), description: form.description })) reset();
  };

  const data = [...whys, ...(contribution ? [{ number: 'contribution', label: 'Contribution', description: contribution, readOnly: true }] : [])];
  const columns = [
    { key: 'label', label: 'Why Analysis' },
    { key: 'description', label: 'Description', render: (why) => <span className={styles.description}>{why.description}</span> },
    ...(canEdit
      ? [{
          key: 'action',
          label: 'Action',
          render: (why) => why.readOnly ? null : (
            <div className={shared.rowActions}>
              <Button variant="outline" size="sm" onClick={() => startEdit(why)} aria-label={`Edit ${why.label}`}>Edit</Button>
              <Button variant="danger" size="sm" onClick={() => onRemove(row, kind, why)} aria-label={`Delete ${why.label}`}>Delete</Button>
            </div>
          ),
        }]
      : []),
  ];

  return (
    <div className={`${styles.kind} ${styles[kind]}`}>
      <h5 className={styles.kindTitle}>{KIND_TITLES[kind]}</h5>
      {canEdit && (
        <div className={styles.whyForm}>
          <SelectField label="Why Analysis" name={`why_${kind}_${row.n_qly_details_no}`} value={number} onChange={(e) => setForm((current) => ({ ...current, number: e.target.value }))} options={WHY_OPTIONS} placeholder="Select Why ?" disabled={isSaving} />
          <TextField label="Description" name={`desc_${kind}_${row.n_qly_details_no}`} multiline value={form.description} onChange={(e) => { setForm((current) => ({ ...current, description: e.target.value })); setError(''); }} placeholder="Enter why description..." error={error} disabled={isSaving} />
          <div className={shared.formActions}>
            <Button variant="success" onClick={submit} loading={isSaving}>{editing ? 'Update' : 'Save'}</Button>
            {editing && <Button variant="secondary" onClick={reset} disabled={isSaving}>Cancel</Button>}
          </div>
        </div>
      )}
      <DataTable columns={columns} data={data} rowKey="number" searchable={false} emptyText="No Why records yet." />
    </div>
  );
}

function CauseBlock({ item, canEdit, isSaving, onSave, onRemove }) {
  const { row, cause } = item;
  return (
    <div className={styles.cause}>
      <div className={styles.causeHeader}>
        <span className={styles.causeType}>{getCauseLabel(cause)}:</span> {row.s_col_1}
      </div>
      <div className={styles.kinds}>
        {Object.values(RCA_KINDS).map((kind) => (
          <WhyBlock key={kind} row={row} kind={kind} canEdit={canEdit} isSaving={isSaving} onSave={onSave} onRemove={onRemove} />
        ))}
      </div>
    </div>
  );
}

/**
 * Root Cause Analysis (legacy #4 "WHY ~ WHY ANALYSIS"): for every primary / secondary root cause of D4,
 * why it occurred and why it was not detected. onNextBlockChange(message) tells the page when "Next" must wait.
 */
export default function RootCauseAnalysisTab({ ncpNo, canEdit, onNextBlockChange }) {
  const toast = useToast();
  const { hasLoaded, error, sections, nextBlock, isSaving, saveWhy, removeWhy } = useWhyAnalysis({ ncpNo, toast });
  const [whyToRemove, setWhyToRemove] = useState(null); // { row, kind, why }
  const [sectionKey, setSectionKey] = useState('');
  const blockNext = hasLoaded && canEdit ? nextBlock : '';

  useEffect(() => {
    onNextBlockChange?.(blockNext);
    return () => onNextBlockChange?.('');
  }, [blockNext, onNextBlockChange]);

  const confirmRemove = async () => {
    const { row, kind, why } = whyToRemove;
    setWhyToRemove(null);
    await removeWhy(row, kind, why.number);
  };

  const renderSection = (section) => (
    section.causes.map((item) => (
      <CauseBlock key={item.row.n_qly_details_no} item={item} canEdit={canEdit} isSaving={isSaving} onSave={saveWhy} onRemove={(row, kind, why) => setWhyToRemove({ row, kind, why })} />
    ))
  );

  const activeKey = sections.some((s) => s.key === sectionKey) ? sectionKey : sections[0]?.key;

  return (
    <Panel title="ROOT CAUSE ANALYSIS - WHY ~ WHY ANALYSIS">
      <p className={styles.tagline}>(Ishikawa diagram - Cause &amp; Effect)</p>
      {!hasLoaded && <p className={error ? shared.error : shared.hint} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>}
      {hasLoaded && sections.length === 0 && <p className={shared.hint}>No primary or secondary root cause yet. Mark the causes in the cause library of D4 first.</p>}
      {hasLoaded && sections.length === 1 && renderSection(sections[0])}
      {hasLoaded && sections.length > 1 && (
        <Tabs tabs={sections.map((section) => ({ key: section.key, label: section.label, content: renderSection(section) }))} activeKey={activeKey} onChange={setSectionKey} keepMounted />
      )}

      <ConfirmDialog
        isOpen={whyToRemove !== null}
        title="Delete Why"
        message="Are you sure you want to delete this why?"
        confirmText="Delete"
        tone="danger"
        loading={isSaving}
        onConfirm={confirmRemove}
        onCancel={() => setWhyToRemove(null)}
      />
    </Panel>
  );
}