import React from 'react';
import ChoiceGroup from './ChoiceGroup';
import {
  BUSINESS_CENTER_OPTIONS, COMPLAINT_DUE_OPTIONS, COMPLAINT_NATURE_OPTIONS, COMPLAINT_TYPE_OPTIONS,
  CUSTOMER_RISK_OPTIONS, DEFECT_CLASS_FALLBACK, EIGHT_D_OPTIONS, PROCESS_OPTIONS,
} from '../../constants/approvalConstants';
import formStyles from '../complaints/ComplaintSearchForm.module.css';
import styles from './approval.module.css';

/** Keeps the saved value selectable even when the dropdown list (API) does not contain it. */
const withCurrent = (list, current) => (current && !list.includes(current) ? [current, ...list] : list);

function SelectField({ label, value, options, placeholder, onChange, disabled }) {
  return (
    <label className={formStyles.field}>
      <span className={formStyles.label}>{label}</span>
      <select className={formStyles.input} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

/** Tab "Complaint Details" (legacy #cd). */
export default function ComplaintDetailsSection({ form, setField, setApprove8d, categories, types, classes }) {
  return (
    <div>
      <ChoiceGroup label="1 Complaint Type" name="compType" options={COMPLAINT_TYPE_OPTIONS} value={form.compType} onChange={(v) => setField('compType', v)} />
      <ChoiceGroup label="2 Complaint due to" name="compDue" options={COMPLAINT_DUE_OPTIONS} value={form.compDue} onChange={(v) => setField('compDue', v)} />
      <ChoiceGroup label="3 Nature of complaint" name="compNatu" options={COMPLAINT_NATURE_OPTIONS} value={form.compNatu} onChange={(v) => setField('compNatu', v)} />
      <ChoiceGroup label="4 Business Center" name="bussiCenter" options={BUSINESS_CENTER_OPTIONS} value={form.bussiCenter} onChange={(v) => setField('bussiCenter', v)} />

      <div className={styles.fieldGrid}>
        <SelectField label="Defect Category" placeholder="Select Defect Category" value={form.defectCategory} options={withCurrent(categories, form.defectCategory)} onChange={(v) => setField('defectCategory', v)} />
        <SelectField label="Defect Type" placeholder="Select Defect Type" value={form.defectType} options={withCurrent(types, form.defectType)} disabled={!form.defectCategory} onChange={(v) => setField('defectType', v)} />
        <SelectField label="Defect Class" placeholder="Please select Defect Class" value={form.defectClass} options={withCurrent(classes.length ? classes : DEFECT_CLASS_FALLBACK, form.defectClass)} onChange={(v) => setField('defectClass', v)} />
      </div>

      <ChoiceGroup label="5 Process name" name="processName" options={PROCESS_OPTIONS} value={form.processName} onChange={(v) => setField('processName', v)} />

      <div className={styles.fieldGrid}>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={form.compSamp} onChange={(e) => setField('compSamp', e.target.checked)} />
          6 Complaint Sample received
        </label>
        <label className={formStyles.field}>
          <span className={formStyles.label}>Sample Requested Date</span>
          <input className={formStyles.input} type="date" value={form.samplReqDate} onChange={(e) => setField('samplReqDate', e.target.value)} />
        </label>
        <label className={formStyles.field}>
          <span className={formStyles.label}>Sample Receipt Date</span>
          <input className={formStyles.input} type="date" value={form.samplReciptDate} onChange={(e) => setField('samplReciptDate', e.target.value)} />
        </label>
      </div>

      <ChoiceGroup label="7 Customer risk assesment" name="custRisk" options={CUSTOMER_RISK_OPTIONS} value={form.custRisk} onChange={(v) => setField('custRisk', v)} />
      <ChoiceGroup label="Do you want to start for the 8D" name="approve8d" options={EIGHT_D_OPTIONS} value={form.approve8d} onChange={setApprove8d} />
    </div>
  );
}