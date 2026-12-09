import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import styles from './FormField.module.css';
import listStyles from './SearchableSelect.module.css';

/** Normalises options to { value, label } and drops empty and repeated values (repeated React keys break filtering). */
const uniqueItems = (options) => {
  const seen = new Set();
  return options
    .map((o) => (typeof o === 'object' ? o : { value: o, label: o }))
    .filter((item) => {
      const key = String(item.value ?? '').trim();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

const WORD_SPLIT = /[^a-z0-9]+/;

/**
 * Keeps the options that match what was typed; an empty box keeps all of them.
 * Each typed word must start a word of the label ("pri pat" finds priya.patil). For e-mail labels only the
 * part before "@" is searched, so letters of the domain do not match everyone. Typing "@" searches the whole label.
 */
const filterItems = (items, query) => {
  const text = query.trim().toLowerCase();
  if (!text) return items;
  const matches = (label) => {
    const lower = String(label).toLowerCase();
    if (text.includes('@')) return lower.includes(text);
    const words = lower.split('@')[0].split(WORD_SPLIT).filter(Boolean);
    return text.split(WORD_SPLIT).filter(Boolean).every((token) => words.some((word) => word.startsWith(token)));
  };
  const found = items.filter((item) => matches(item.label));
  // Labels that begin with the typed text come first.
  const startsWith = (item) => String(item.label).trim().toLowerCase().startsWith(text);
  return [...found.filter(startsWith), ...found.filter((item) => !startsWith(item))];
};

/**
 * Dropdown with a search box: typing filters the options, an empty box shows all of them.
 * options: ['A', 'B'] or [{ value, label }]. onChange gets { target: { name, value } } like a normal select.
 */
export default function SearchableSelect({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Search or select',
  ariaLabel,
  disabled = false,
  required = false,
  error = '',
  size = 'md',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const inputId = useId();
  const listId = useId();

  const items = useMemo(() => uniqueItems(options), [options]);
  const selected = items.find((item) => item.value === value);
  const visible = useMemo(() => filterItems(items, query), [items, query]);

  const close = () => {
    setIsOpen(false);
    setQuery('');
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) close();
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex]);

  const pick = (item) => {
    onChange?.({ target: { name, value: item.value } });
    close();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) return setIsOpen(true);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      return setActiveIndex((current) => Math.min(Math.max(current + step, 0), visible.length - 1));
    }
    if (event.key === 'Enter' && isOpen) {
      event.preventDefault();
      if (visible[activeIndex]) pick(visible[activeIndex]);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      close();
    }
  };

  const controlClass = [styles.control, styles.select, listStyles.input, size !== 'md' && styles[size], error && styles.invalid].filter(Boolean).join(' ');

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')} ref={rootRef}>
      {label && (
        <label className={styles.label} htmlFor={inputId}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </label>
      )}
      <div className={listStyles.box}>
        <input
          id={inputId}
          className={controlClass}
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          disabled={disabled}
          name={name}
          value={isOpen ? query : selected?.label ?? value ?? ''}
          placeholder={isOpen && selected ? selected.label : placeholder}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />
        {isOpen && (
          <ul className={listStyles.list} id={listId} role="listbox" ref={listRef}>
            {visible.length === 0 && <li className={listStyles.empty}>No matches</li>}
            {visible.map((item, index) => (
              <li
                key={item.value}
                role="option"
                aria-selected={item.value === value}
                className={[listStyles.option, index === activeIndex && listStyles.active, item.value === value && listStyles.selected].filter(Boolean).join(' ')}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => pick(item)}
              >
                {item.label}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  );
}