import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './FormField.module.css';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CAL_WIDTH = 260;
const CAL_HEIGHT = 300; // approx., used to decide whether the popup opens above or below

const pad = (n) => String(n).padStart(2, '0');
const toIso = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`; // month is 0-based
const toDisplay = (iso) => (iso ? `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}` : '');

/**
 * Custom themed date field. Value in/out stays 'YYYY-MM-DD' (like a native date input),
 * but it always displays as dd-mm-yyyy with a brand calendar popup instead of the browser default.
 * The popup is portaled to <body> so a Panel's overflow:hidden never clips it.
 * onChange receives { target: { name, value, type } } so existing form handlers keep working.
 */
export default function DateField({
  label,
  name,
  value,
  onChange,
  min,
  max,
  disabled = false,
  required = false,
  error = '',
  size = 'md',
  className = '',
  ...props
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ year: new Date().getFullYear(), month: new Date().getMonth() });
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const inputRef = useRef(null);
  const calRef = useRef(null);

  const selected = value || '';

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    const onDoc = (e) => {
      if (inputRef.current?.contains(e.target) || calRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  const openCalendar = () => {
    if (disabled) return;
    const rect = inputRef.current.getBoundingClientRect();
    const left = Math.min(rect.left, window.innerWidth - CAL_WIDTH - 8);
    const below = rect.bottom + 4;
    const top = below + CAL_HEIGHT > window.innerHeight && rect.top > CAL_HEIGHT ? rect.top - CAL_HEIGHT - 4 : below;
    setCoords({ top, left });

    const base = selected
      ? { year: Number(selected.slice(0, 4)), month: Number(selected.slice(5, 7)) - 1 }
      : { year: new Date().getFullYear(), month: new Date().getMonth() };
    setView(base);
    setOpen(true);
  };

  const shiftMonth = (delta) => setView((v) => {
    const m = v.month + delta;
    return { year: v.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 };
  });

  const selectDay = (day) => {
    onChange({ target: { name, value: toIso(view.year, view.month, day), type: 'date', checked: false } });
    setOpen(false);
  };

  const inputClass = [styles.control, styles.dateInput, size !== 'md' && styles[size], error && styles.invalid].filter(Boolean).join(' ');

  const firstDow = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const now = new Date();
  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      {label && (
        <span className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </span>
      )}
      <div className={styles.dateWrap}>
        <input
          ref={inputRef}
          className={inputClass}
          name={name}
          value={toDisplay(selected)}
          placeholder="Select date"
          readOnly
          disabled={disabled}
          required={required}
          onClick={openCalendar}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        <button
          type="button"
          className={styles.dateIcon}
          onClick={() => (open ? setOpen(false) : openCalendar())}
          disabled={disabled}
          aria-label="Open calendar"
          tabIndex={-1}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </button>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}

      {open && createPortal(
        <div ref={calRef} className={styles.cal} role="dialog" aria-label="Choose date" style={{ top: coords.top, left: coords.left }}>
          <div className={styles.calHead}>
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month">&#8249;</button>
            <span>{MONTHS[view.month]} {view.year}</span>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month">&#8250;</button>
          </div>
          <div className={styles.calGrid}>
            {WEEKDAYS.map((w) => <span key={w} className={styles.calWeekday}>{w}</span>)}
            {cells.map((day, i) => {
              if (day === null) return <span key={`blank-${i}`} />;
              const iso = toIso(view.year, view.month, day);
              const isDisabled = (min && iso < min) || (max && iso > max);
              const isSelected = iso === selected;
              const dayClass = [styles.calDay, isSelected && styles.calDaySelected, !isSelected && iso === todayIso && styles.calDayToday].filter(Boolean).join(' ');
              return (
                <button key={iso} type="button" className={dayClass} disabled={isDisabled} onClick={() => selectDay(day)}>
                  {day}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
