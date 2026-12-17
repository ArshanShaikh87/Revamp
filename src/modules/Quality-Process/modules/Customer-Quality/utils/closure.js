import { toLegacyDate } from './dateUtils';
import { COMPLAINT_STATUS } from '../constants/customerQualityConstants';
import { buildRecordPayload, parseProblemDefinition, validateBreakdown } from './problemDefinition';
/** The five stages whose dates come from the other steps. `label` is what the database stores (spelling included). */
export const PROGRESS_STAGES = Object.freeze([
  { label: 'Problem Defination', title: 'Problem Definition' },
  { label: 'Containment Action', title: 'Containment Action' },
  { label: 'Root Cause Analysis', title: 'Root Cause Analysis' },
  { label: 'Corrective Action', title: 'Corrective Action' },
  { label: 'Solution Confirmation', title: 'Solution Confirmation' },
]);
export const CLOSURE_LABEL = 'Clousure';
export const CLOSURE_TITLE = 'Closure';

const pad = (number) => String(number).padStart(2, '0');

/** Any date text the backend sends as YYYY-MM-DD in local time ('' when it is not a date). */
export const toLocalIsoDate = (value) => {
  const text = String(value ?? '').trim();
  if (!text || text === 'NaN-NaN-NaN') return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const dayFirst = text.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (dayFirst) return `${dayFirst[3]}-${pad(dayFirst[2])}-${pad(dayFirst[1])}`;
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return '';
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
};

export const formatClosureDate = (value) => {
  const iso = toLocalIsoDate(value);
  return iso ? toLegacyDate(iso) : '';
};

/** Completion date of each stage, by label. Root Cause is the date the first cause was added. */
export const stageDates = ({ record, stages }) => ({
  'Problem Defination': toLocalIsoDate(record?.d_cmplt_rcv_date || record?.s_date),
  'Containment Action': toLocalIsoDate(stages?.ca_col_2),
  'Root Cause Analysis': toLocalIsoDate(stages?.rc_col_14),
  'Corrective Action': toLocalIsoDate(stages?.cal_col_4),
  'Solution Confirmation': toLocalIsoDate(stages?.rds_col_4 || stages?.pre_col_4),
});

const dayNumber = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 86400000;
};

/**
 * Days needed for the analysis (legacy rule): from the root cause date to the D6 implementation date, otherwise from the
 * start of the notification to the D6 date. '' while the D6 date is not there.
 */
export const totalDays = ({ record, stages }) => {
  const start = toLocalIsoDate(record?.d_cmplt_rcv_date || record?.s_date);
  const d6 = toLocalIsoDate(stages?.d6_col_3_impli_date);
  const rootCause = toLocalIsoDate(stages?.rc_col_14);
  let days = '';
  if (start && d6) days = Math.floor(dayNumber(d6) - dayNumber(start));
  if (rootCause && d6) days = Math.abs(dayNumber(d6) - dayNumber(rootCause));
  return days;
};

/** The closure date is mandatory and cannot be earlier than any stage date. Returns an error text or ''. */
export const validateClosureDate = (date, dates) => {
  if (!date) return 'Select the closure date first.';
  const early = PROGRESS_STAGES.find((stage) => dates[stage.label] && date < dates[stage.label]);
  return early ? `Closure date cannot be earlier than ${early.title} (${formatClosureDate(dates[early.label])}).` : '';
};

const text = (value) => String(value ?? '').trim();

/**
 * Why the report cannot be completed yet ('' = it can). d6 is { expected, added } of getD6Completion.
 * Same rules as the legacy Complete button: every D5 action is in D6, scope and severity are filled, D2 is complete.
 */
export const completionBlock = ({ record, d6 }) => {
  if (d6.expected > 0 && d6.expected > d6.added) {
    return 'Not all corrective actions have been added to D6. Please add the remaining actions to D6 before completing the report.';
  }
  if (!text(record?.s_problem_scope)) return 'Problem Scope should not be blank. Please fill it in Problem Awareness.';
  if (!text(record?.s_problem_severity)) return 'Problem Severity should not be blank. Please fill it in Problem Awareness.';
  const missing = validateBreakdown(parseProblemDefinition(record?.s_problem_defination).breakdown);
  return missing ? `Please complete the D2 Problem Definition first. ${missing}` : '';
};

/**
 * Payload that completes the report: the record sent back unchanged with status 0. The backend then saves the total time
 * (s_total_time) and closure date, builds the report PDF and mails it. days is the total time of totalDays() ('' when unknown).
 */
export const buildCompletionPayload = ({ record, userId, days, closureDate }) =>
  buildRecordPayload({
    record,
    userId,
    changes: {
      status: COMPLAINT_STATUS.COMPLETED,
      ...(days !== '' ? { tym: String(days) } : {}),
      ...(closureDate ? { s_closure_date: closureDate } : {}),
    },
  });

  /**
 * The unique DMS code of a completed report (legacy: results[0][0].s_dms_cmplt_no, "DMS_<ncp>" when the backend has none yet).
 * The user needs it to process the notification in SAP.
 */
export const getDmsNumber = (response, ncpNo) => {
  const record = Array.isArray(response) && Array.isArray(response[0]) ? response[0][0] : null;
  return record ? record.s_dms_cmplt_no || `DMS_${record.s_ncp_no ?? ncpNo}` : 'ID_PENDING';
};