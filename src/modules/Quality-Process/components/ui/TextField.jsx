import React from 'react';
import styles from './FormField.module.css';

/** Labelled text input with the same look as SelectField / DateField. onChange gets the normal DOM event. */
export default function TextField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  disabled = false,
  required = false,
  error = '',
  size = 'md',
  className = '',
  ...props
}) {
  const controlClass = [styles.control, size !== 'md' && styles[size], error && styles.invalid].filter(Boolean).join(' ');

  return (
    <label className={[styles.field, className].filter(Boolean).join(' ')}>
      {label && (
        <span className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </span>
      )}
      <input
        className={controlClass}
        type={type}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {error && <p className={styles.error} role="alert">{error}</p>}
    </label>
  );
}