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
  multiline = false,
  className = '',
  ...props
}) {
  const Control = multiline ? 'textarea' : 'input';
  const controlClass = [styles.control, size !== 'md' && styles[size], multiline && styles.multiline, error && styles.invalid].filter(Boolean).join(' ');

  return (
    <label className={[styles.field, className].filter(Boolean).join(' ')}>
      {label && (
        <span className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </span>
      )}
      <Control
        className={controlClass}
        type={multiline ? undefined : type}
        rows={multiline ? 3 : undefined}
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