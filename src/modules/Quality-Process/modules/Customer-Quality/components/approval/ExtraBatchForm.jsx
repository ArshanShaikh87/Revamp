import React, { useState } from 'react';
import { Button } from '../../../../components/ui';
import { BATCH_TEXT_MAX_LENGTH, EMPTY_EXTRA_BATCH, OPERATION_OPTIONS } from '../../constants/batchConstants';
import { validateExtraBatch } from '../../utils/batchValidation';
import styles from './batch.module.css';

const TEXT_FIELDS = [
  { name: 'batchNo', label: 'Batch Number' },
  { name: 'machineName', label: 'Machine name' },
  { name: 'operatorName', label: 'Operator name' },
  { name: 'inspectorName', label: 'Inspector name' },
  { name: 'shift', label: 'Shift' },
];

/** Form to add the operator and inspector of a complaint lot. onSubmit(form) resolves true when saved. */
export default function ExtraBatchForm({ onSubmit, isSaving }) {
  const [form, setForm] = useState(EMPTY_EXTRA_BATCH);
  const [validationError, setValidationError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const error = validateExtraBatch(form);
    setValidationError(error);
    if (error) return;

    const wasSaved = await onSubmit(form);
    if (wasSaved) setForm(EMPTY_EXTRA_BATCH);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fields}>
        <label className={styles.field}>
          <span className={styles.label}>Operation Name</span>
          <select className={styles.input} name="operationName" value={form.operationName} onChange={handleChange}>
            <option value="">Select Operation Name</option>
            {OPERATION_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        {TEXT_FIELDS.map(({ name, label }) => (
          <label key={name} className={styles.field}>
            <span className={styles.label}>{label}</span>
            <input className={styles.input} name={name} value={form[name]} onChange={handleChange} maxLength={BATCH_TEXT_MAX_LENGTH} />
          </label>
        ))}

        <label className={styles.field}>
          <span className={styles.label}>Date</span>
          <input className={styles.input} type="date" name="date" value={form.date} onChange={handleChange} />
        </label>
      </div>

      {validationError && <p className={styles.error} role="alert">{validationError}</p>}

      <div>
        <Button type="submit" variant="success" loading={isSaving}>Add</Button>
      </div>
    </form>
  );
}