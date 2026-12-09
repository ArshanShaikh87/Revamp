import React from 'react';
import styles from './approval.module.css';

function CheckWithText({ checked, onCheck, label, text, onText, textLabel, placeholder, name, error }) {
  return (
    <div className={styles.block}>
      <label className={styles.checkRow}>
        <input type="checkbox" checked={checked} onChange={(e) => onCheck(e.target.checked)} />
        {label}
      </label>
      {checked && onText && (
        <>
          <textarea
            id={`field-${name}`} className={styles.textarea} value={text} onChange={(e) => onText(e.target.value)}
            aria-label={textLabel} placeholder={placeholder} aria-invalid={error ? true : undefined}
          />
          {error && <p className={styles.error} role="alert">{error}</p>}
        </>
      )}
    </div>
  );
}

/** Tab "Preliminary Investigation" (legacy #pi). Only shown when 8D is started. */
export default function PreliminaryInvestigationSection({ form, errors, setField }) {
  return (
    <div>
      <div className={styles.block}>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={form.keepRetained} onChange={(e) => setField('keepRetained', e.target.checked)} />
          1 Do we keep retained sample ?
        </label>
        {form.keepRetained && (
          <CheckWithText
            checked={form.retainedChecked} onCheck={(v) => setField('retainedChecked', v)} label="Retained samples checked ?"
            text={form.retainedText} onText={(v) => setField('retainedText', v)} textLabel="Observation" placeholder="Observation"
            name="retainedText" error={errors.retainedText}
          />
        )}
      </div>

      <CheckWithText
        checked={form.prodLogChecked} onCheck={(v) => setField('prodLogChecked', v)} label="2 Production log book checked ?"
        text={form.prodLogText} onText={(v) => setField('prodLogText', v)} textLabel="Production log book observation" placeholder="Observation"
        name="prodLogText" error={errors.prodLogText}
      />

      <div className={styles.block}>
        <label className={styles.checkRow} htmlFor="controlsText">3 What are current controls in place to avoid this defect ?</label>
        <textarea id="controlsText" className={styles.textarea} value={form.controlsText} onChange={(e) => setField('controlsText', e.target.value)} />
      </div>

      <CheckWithText checked={form.adequately} onCheck={(v) => setField('adequately', v)} label="4 Were those controls adequately checked during non conformance?" />
    </div>
  );
}