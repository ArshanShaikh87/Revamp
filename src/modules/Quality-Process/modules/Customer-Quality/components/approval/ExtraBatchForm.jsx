import React, { useState } from 'react';
import { Button, DateField, SelectField } from '../../../../components/ui';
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
        <SelectField
  size="lg"
  label="Operation Name"
  name="operationName"
  value={form.operationName}
  onChange={handleChange}
  placeholder="Select Operation Name"
  options={OPERATION_OPTIONS}
/>

        {TEXT_FIELDS.map(({ name, label }) => (
          <label key={name} className={styles.field}>
            <span className={styles.label}>{label}</span>
            <input className={styles.input} name={name} value={form[name]} onChange={handleChange} maxLength={BATCH_TEXT_MAX_LENGTH} />
          </label>
        ))}

        <DateField size="lg" label="Date" name="date" value={form.date} onChange={handleChange} />
      </div>

      {validationError && <p className={styles.error} role="alert">{validationError}</p>}

      <div>
        <Button type="submit" variant="success" loading={isSaving}>Add</Button>
      </div>
    </form>
  );
}