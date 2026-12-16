import React, { useMemo, useState } from 'react';
import { Button, Panel, SelectField, TextField, useToast } from '../../../../components/ui';
import useProblemAwareness from '../../hooks/useProblemAwareness';
import { hasErrors } from '../../utils/containment';
import { EPL_PROCESSES, PROBLEM_SCOPES, PROBLEM_SEVERITIES, toAwarenessForm, validateAwareness, withSavedValue } from '../../utils/problemAwareness';
import styles from './ProblemAwarenessTab.module.css';

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <header className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>{title}</h3>
      </header>
      <div className={styles.grid}>{children}</div>
    </section>
  );
}

function AwarenessForm({ record, canEdit, isSaving, onSave }) {
  const [form, setForm] = useState(() => toAwarenessForm(record));
  const [errors, setErrors] = useState({});
  const scopes = useMemo(() => withSavedValue(PROBLEM_SCOPES, form.scope), [form.scope]);
  const severities = useMemo(() => withSavedValue(PROBLEM_SEVERITIES, form.severity), [form.severity]);
  const processes = useMemo(() => withSavedValue(EPL_PROCESSES, form.process), [form.process]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateAwareness(form);
    setErrors(found);
    if (!hasErrors(found)) onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Section title="Problem Classification">
        <SelectField label="Problem Scope" name="scope" value={form.scope} onChange={handleChange} options={scopes} placeholder="Select Problem Scope" disabled={!canEdit} />
        <SelectField label="Problem Severity" name="severity" value={form.severity} onChange={handleChange} options={severities} placeholder="Select Problem Severity" disabled={!canEdit} />
      </Section>

      <Section title="Problem Source">
        <SelectField label="EPL Process" name="process" value={form.process} onChange={handleChange} options={processes} placeholder="Select Process" disabled={!canEdit} />
        <TextField label="Customer" name="customer" value={form.customer} onChange={handleChange} placeholder="Eg. Enter Customer Percentage" disabled={!canEdit} />
        <TextField label="Other" name="other" value={form.other} onChange={handleChange} placeholder="Eg. Enter other Percentage" disabled={!canEdit} />
      </Section>

      <Section title="Process History">
        <TextField label="Present Scrap %" name="ppm" value={form.ppm} onChange={handleChange} disabled={!canEdit} />
        <TextField label="Process Audit Rating/Score" name="audit" value={form.audit} onChange={handleChange} disabled={!canEdit} />
        <TextField label="Cp" name="cp" type="number" step="any" value={form.cp} onChange={handleChange} error={errors.cp} disabled={!canEdit} />
        <TextField label="Cpk" name="cpk" type="number" step="any" value={form.cpk} onChange={handleChange} error={errors.cpk} disabled={!canEdit} />
      </Section>

      <p className={styles.helpNote}>
        <strong>Note:</strong> Cp, Cpk should be carried for the affected machine and processes.
        <br />
        <strong>Ex:</strong> Side seam failure on HSL line, so one must carry out Cp / Cpk of Overlap, Seam compression, Burst strength.
      </p>

      {!canEdit && <p className={styles.note}>This notification is not in 8D progress, so it cannot be edited.</p>}
      {canEdit && (
        <div className={styles.actions}>
          <Button type="submit" variant="primary" loading={isSaving}>Save &amp; Next</Button>
        </div>
      )}
    </form>
  );
}

/** Problem Awareness (legacy #1): scope, severity, where the problem comes from and the process history. onSaved() runs after a successful save. */
export default function ProblemAwarenessTab({ ncpNo, userId, canEdit, onSaved }) {
  const toast = useToast();
  const { record, error, isSaving, save } = useProblemAwareness({ ncpNo, userId, toast });

  const handleSave = async (form) => {
    if (await save(form)) onSaved();
  };

  return (
    <Panel title="PROBLEM AWARENESS" className={styles.panelWide}>
      {!record && <p className={error ? styles.error : styles.note} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>}
      {record && <AwarenessForm key={record.s_ncp_no} record={record} canEdit={canEdit} isSaving={isSaving} onSave={handleSave} />}
    </Panel>
  );
}