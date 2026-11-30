import React from 'react';
import { Spinner } from './Spinner';
import styles from './Button.module.css';

/** variant: primary | secondary | success | danger | outline | ghost   size: sm | md | lg */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const classes = [styles.btn, styles[variant], size !== 'md' && styles[size], block && styles.block, className]
    .filter(Boolean)
    .join(' ');
  const onDark = variant === 'primary' || variant === 'success' || variant === 'danger';
  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {loading && <Spinner size={14} onDark={onDark} />}
      {children}
    </button>
  );
}
