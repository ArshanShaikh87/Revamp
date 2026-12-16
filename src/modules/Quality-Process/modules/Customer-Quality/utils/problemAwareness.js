import { buildRecordPayload, straightenApostrophes } from './problemDefinition';

export const PROBLEM_SCOPES = Object.freeze(['New', 'Existing', 'Reopened']);
// The stored value of Aesthetic is spelled "Asthetic" in the database and the legacy reports, so the value stays as it is.
export const PROBLEM_SEVERITIES = Object.freeze([
  { value: 'Safety', label: 'Safety' },
  { value: 'Regulatory', label: 'Regulatory' },
  { value: 'Functional', label: 'Functional' },
  { value: 'Asthetic', label: 'Aesthetic' },
  { value: 'Others', label: 'Others' },
]);
export const EPL_PROCESSES = Object.freeze([
  'Tubing - Plastic', 'Printing-Slik Screen', 'Labeling', 'Hot Foil Stamping', 'Injection Molding', 'Sleeving', 'Heading', 'Lami-Printing',
  'Plastic-Print', 'Laminator', 'Plastic - Capping', 'Tubing', 'Blown Film', 'Slitting', 'Capping/Top Seal',
]);

const NUMBER = /^-?\d+(\.\d+)?$/;
const text = (value) => String(value ?? '').trim();

/** Form values from the loaded record. */
export const toAwarenessForm = (record) => ({
  scope: record.s_problem_scope ?? '',
  severity: record.s_problem_severity ?? '',
  process: record.s_problem_in_house ?? '',
  customer: record.s_problem_by_customer ?? '',
  other: record.s_problem_by_other ?? '',
  ppm: record.s_present_ppm ?? '',
  audit: record.s_pro_audit_rating_score ?? '',
  cp: String(record.n_cp ?? ''),
  cpk: String(record.n_cpk ?? ''),
});

/** Scope and severity are only mandatory when the problem is closed (legacy); Cp and Cpk go into SQL as numbers. */
export const validateAwareness = ({ cp, cpk }) => ({
  cp: !text(cp) || NUMBER.test(text(cp)) ? '' : 'Enter a number',
  cpk: !text(cpk) || NUMBER.test(text(cpk)) ? '' : 'Enter a number',
});

/** True when the closure rule (scope and severity filled) is met; the closure step will use this. */
export const isAwarenessComplete = (record) => Boolean(text(record?.s_problem_scope) && text(record?.s_problem_severity));

/** Keeps a value that is saved but no longer in the list selectable. */
export const withSavedValue = (options, value) => {
  const known = options.some((option) => (typeof option === 'object' ? option.value : option) === value);
  return value && !known ? [value, ...options] : options;
};

const clean = (value) => straightenApostrophes(text(value)); // these columns go into SQL without escaping

/** Payload of the awareness save: its fields on top of the unchanged record (the D2 text is sent back as it is). */
export const buildAwarenessPayload = ({ record, userId, form }) =>
  buildRecordPayload({
    record,
    userId,
    changes: {
      problemScope: form.scope,
      problemSeverity: form.severity,
      Inhouse: form.process,
      customer: clean(form.customer),
      other: clean(form.other),
      ppm: clean(form.ppm),
      pars: clean(form.audit),
      cp: text(form.cp),
      cpk: text(form.cpk),
    },
  });