import React from 'react';
import styles from './approval.module.css';

/** Radio group (legacy <input type="radio" name=...> rows). options: [{ value, label }]. `error` is shown under the options. */
export default function ChoiceGroup({ label, name, options, value, onChange, error, disabled = false }) {
  return (
    <fieldset id={`field-${name}`} className={styles.group} aria-invalid={error ? true : undefined}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} disabled={disabled} />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </fieldset>
  );
}