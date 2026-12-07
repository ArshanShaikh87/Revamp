import React from 'react';
import styles from './approval.module.css';

/** Radio group (legacy <input type="radio" name=...> rows). options: [{ value, label }] */
export default function ChoiceGroup({ label, name, options, value, onChange }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}