import { CAUSES_PER_CATEGORY, FISHBONE_CATEGORIES } from '../constants/eightDConstants';

const CAUSE_COUNT = FISHBONE_CATEGORIES.length * CAUSES_PER_CATEGORY;

/** Causes of category g are stored in s_col_{2+4g} .. s_col_{4+4g} of the RCN row; s_col_25 holds the effect. */
const causeColumn = (index) => 2 + 4 * Math.floor(index / CAUSES_PER_CATEGORY) + (index % CAUSES_PER_CATEGORY);

export const EMPTY_CAUSE = Object.freeze({ text: '', picked: false });

/** A stored cause is "text;1" (picked as most affected) or "text;0". The flag is read after the LAST ";" so texts containing ";" survive. */
export const parseCause= (value) => {
  const stored = value ? String(value) : '';
  const cut = stored.lastIndexOf(';');
  return cut === -1 ? { text: stored, picked: false } : { text: stored.slice(0, cut), picked: stored.slice(cut + 1).trim() === '1' };
};

/** Saved RCN row (or null) -> { effect, causes: [18 x { text, picked }] } in page order. */
export const toDraft = (record) => ({
  effect: record?.s_col_25 ? String(record.s_col_25) : '',
  causes: Array.from({ length: CAUSE_COUNT }, (_, index) => parseCause(record?.[`s_col_${causeColumn(index)}`])),
});

export const hasAnyCause = (causes) => causes.some((cause) => cause.text.trim() !== '');

// Columns of an RC (root cause) row that hold the why-why answers (legacy hasWhyWhyAnalysis).
const WHY_WHY_COLUMNS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 16, 17, 18, 19, 20, 21, 26, 27, 28, 29];
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

/** True when a why-why analysis was already started for this cause; such a cause must not be removed. */
export const isWhyWhyStarted = (rootCauses, text, section) =>
  text.trim() !== '' &&
  rootCauses.some(
    (row) => same(row.s_type_seq_no, section) && same(row.s_col_1, text) && WHY_WHY_COLUMNS.some((n) => String(row[`s_col_${n}`] ?? '').trim() !== ''),
  );

/** Request body of saveRootCause for the D4 grid (legacy saveRootCause, step 1). */
export const buildFishbonePayload = (ncpNo, { effect, causes }) => {
  const payload = { results: [], s_type: 'RCN', ncp_ref: ncpNo, validation_data: [], step: 1, cause19: effect, causes: [] };
  FISHBONE_CATEGORIES.forEach(({ label }, category) => {
    payload[`head${category + 1}`] = label;
  });
  causes.forEach((cause, index) => {
    payload[`cause${index + 1}`] = `${cause.text};${cause.picked ? 1 : 0}`;
    if (cause.text.trim()) {
      const { label } = FISHBONE_CATEGORIES[Math.floor(index / CAUSES_PER_CATEGORY)];
      payload.causes.push(`${cause.text.trim()}+:+${label}+:+PENDING_VALIDATION`);
    }
  });
  return payload;
};