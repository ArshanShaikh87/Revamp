import React from 'react';
import styles from './FormField.module.css';

/** options: ['A', 'B']  or  [{ value: 'a', label: 'A' }]. onChange gets the normal DOM event. */
export default function SelectField({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  disabled = false,
  required = false,
  error = '',
  size = 'md',
  className = '',
  ...props
}) {
  // null passes typeof 'object' but cannot be destructured below, so drop nullish options first.
  const items = options.filter((o) => o != null).map((o) => (typeof o === 'object' ? o : { value: o, label: o }));
  const controlClass = [styles.control, styles.select, size !== 'md' && styles[size], error && styles.invalid]
    .filter(Boolean)
    .join(' ');

  return (
    <label className={[styles.field, className].filter(Boolean).join(' ')}>
      {label && (
        <span className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </span>
      )}
      <select
        className={controlClass}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : undefined}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {items.map(({ value: v, label: text }) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </label>
  );
}