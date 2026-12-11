import { CAUSE_CLASSIFICATIONS, FISHBONE_CATEGORIES } from '../constants/eightDConstants';

const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
const CLASSIFICATION_VALUES = CAUSE_CLASSIFICATIONS.map((item) => item.value);

/** The status text of a saved cause is "1;cause;remark;STATUS"; the report reads the remark from it. */
const readSavedRemark = (status) => {
  const parts = String(status ?? '').split(';');
  return parts.length >= 4 ? parts[2] : '';
};

const readClassification = (value) => {
  const classification = String(value ?? '').trim().toUpperCase();
  return CLASSIFICATION_VALUES.includes(classification) ? classification : '';
};

/**
 * Root-cause rows -> one list per fishbone category (in category order) of { id, number, text, status, remark }.
 * `number` is the position of the cause inside its category: the legacy page sends it as `k`.
 * A cause that was never saved here starts with the remark typed for the same extra cause in "Add more causes".
 */
export const toLibraryRows = (causes, extraByCategory) =>
  FISHBONE_CATEGORIES.map((category, categoryIndex) =>
    causes
      .filter((row) => same(row.s_type_seq_no, category.label))
      .map((row, index) => ({
        id: row.n_qly_details_no,
        number: index + 1,
        text: String(row.s_col_1 ?? ''),
        status: readClassification(row.s_root_cause_type),
        remark: readSavedRemark(row.s_status) || extraByCategory[categoryIndex].find((extra) => same(extra.text, row.s_col_1))?.remark || '',
      })),
  );

/** Form of one library row. A cause that has a status was saved before, so its tick starts checked (legacy). */
export const toRowForm = (row) => ({ ticked: row.status !== '', remark: row.remark, status: row.status });

export const isRowChanged = (form, row) => {
  const saved = toRowForm(row);
  return Object.keys(saved).some((field) => form[field] !== saved[field]);
};

/**
 * Tick, validation text and status are all mandatory to save a cause (legacy rule). ";" is not allowed in the text
 * because the saved value "1;cause;remark;STATUS" is split at every ";" by the report.
 */
export const validateRow = ({ ticked, remark, status }, text) => {
  const errors = {};
  if (!ticked) errors.ticked = 'Tick the cause to confirm it.';
  if (!remark.trim()) errors.remark = 'Required';
  else if (remark.includes(';')) errors.remark = 'Please do not use ";" here.';
  if (!status) errors.status = 'Required';
  if (text.includes(';')) errors.ticked = 'This cause contains ";". Please correct it in the fishbone first.';
  return errors;
};

export const hasErrors = (errors) => Object.values(errors).some(Boolean);

/** Request body of update_cause_validation (legacy Add()). `text` must be the cause exactly as stored: the backend finds the row by it. */
export const buildCauseValidationPayload = ({ ncpNo, userId, suffix, number, text, remark, status }) => {
  const trimmedRemark = remark.trim();
  return { val1: text, val2: trimmedRemark, sts: status, k: number, type: suffix, uid: userId, ncp_ref: ncpNo, concate_val: `1;${text};${trimmedRemark};${status}` };
};