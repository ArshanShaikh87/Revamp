import { CAUSES_PER_CATEGORY, EXTRA_CAUSES_PER_CATEGORY } from '../constants/eightDConstants';
import { buildFishbonePayload, parseCause } from './fishbone';

/** Backend names of one extra cause: the cause is a column of the fishbone row, its remark is a separate stored value. */
const causeColumn = (suffix, number) => `s_col_${number}_${suffix}`;
const remarkField = (suffix, number) => `validating_res${number}_${suffix}`;

export const EMPTY_EXTRA_CAUSE = Object.freeze({ text: '', picked: false, remark: '' });
/**
 * Saving a row of the cause library writes "1;cause;remark;STATUS" into the same column (legacy update_cause_validation).
 * Such a value is not an extra cause; it is shown as an empty slot instead of garbage text.
 */
const LIBRARY_VALUE = /^[01];[\s\S]*;(PRIMARY|SECONDARY|NOT_ROOT_CAUSE)$/;
const parseExtraCause = (value) => (LIBRARY_VALUE.test(String(value ?? '')) ? { text: '', picked: false } : parseCause(value));

/** Rows of get_validation_remark ({ s_filed, s_value }) -> { [s_filed]: s_value }. */
export const toRemarkMap = (rows) => Object.fromEntries(rows.map((row) => [row.s_filed, String(row.s_value ?? '')]));

/** The extra causes of one category as [10 x { text, picked, remark }]; works for a notification with no saved fishbone yet. */
export const toExtraCauses = (record, remarks, suffix) =>
  Array.from({ length: EXTRA_CAUSES_PER_CATEGORY }, (_, index) => ({
    ...parseExtraCause(record?.[causeColumn(suffix, index + 1)]),
    remark: remarks[remarkField(suffix, index + 1)] ?? '',
  }));

export const countCauses = (causes) => causes.filter((cause) => cause.text.trim() !== '').length;

/** Extra causes can be added only after the three first causes of the category are saved (legacy checktextField). */
export const hasInitialCauses = (savedCauses, categoryIndex) =>
  savedCauses.slice(categoryIndex * CAUSES_PER_CATEGORY, (categoryIndex + 1) * CAUSES_PER_CATEGORY).every((cause) => cause.text.trim() !== '');

/**
 * Request body of saveRootCause for the extra causes of one category (legacy prepare_root_cuse_data).
 * The backend rewrites every cause1..cause19 it receives, so the SAVED main grid is sent along unchanged;
 * a remark is kept only for a cause that still has a text.
 */
export const buildExtraCausesPayload = (ncpNo, savedDraft, suffix, extraCauses) => {
  const payload = buildFishbonePayload(ncpNo, savedDraft);
  payload.validation_data = [];
  extraCauses.forEach((cause, index) => {
    const number = index + 1;
    payload[causeColumn(suffix, number)] = `${cause.text};${cause.picked ? 1 : 0}`;
    payload.validation_data.push({ ncp_no: ncpNo, s_filed: remarkField(suffix, number), s_value: cause.text.trim() ? cause.remark : '' });
  });
  return payload;
};