import { CORRECTIVE_KINDS, RCA_KINDS, SFA_SEQUENCE } from '../constants/eightDConstants';
import { toDateInput } from './containment';
import { toLegacyDate } from './dateUtils';
import { buildSections, getCauseLabel, getWhys } from './rootCauseAnalysis';

const text = (value) => String(value ?? '').trim();

/** "Why 3 - description" of the last why, or '' when there is none. */
const describeLastWhy = (whys) => {
  const last = whys.at(-1);
  return last ? `${last.label} - ${last.description}` : '';
};

/** Last why of the systematic failure assessment (the rows are sorted by their why number first). */
const describeLastSfaWhy = (sfaWhyRows) => {
  const level = (row) => Number(/Why\s+(\d+)/i.exec(text(row.s_col_1))?.[1] ?? 0);
  const filled = sfaWhyRows.filter((row) => text(row.s_col_2)).sort((a, b) => level(a) - level(b));
  const last = filled.at(-1);
  return last ? `${text(last.s_col_1)} - ${text(last.s_col_2)}` : '';
};

/**
 * Tabs of the D5 page: one per root-cause section (primary causes first), then the systematic failure assessment.
 * Each tab lists its causes with the last why of every kind, which is the reference saved with an action.
 */
export const buildCauseTabs = (rootCauseRows, sfaWhyRows) => {
  const sections = buildSections(rootCauseRows).map((section) => ({
    key: section.key,
    label: `${getCauseLabel(section.causes[0].cause)} - ${section.key}`,
    kinds: CORRECTIVE_KINDS,
    causes: section.causes.map(({ row, cause }) => ({
      title: getCauseLabel(cause),
      lastWhy: {
        Occurrence: describeLastWhy(getWhys(row, RCA_KINDS.OCCURRENCE)),
        'Non-Detection': describeLastWhy(getWhys(row, RCA_KINDS.NON_DETECTION)),
      },
    })),
  }));
  // The assessment has only occurrence actions (like the legacy page).
  const sfa = {
    key: SFA_SEQUENCE,
    label: 'SYSTEMATIC FAILURE ASSESSMENT',
    kinds: CORRECTIVE_KINDS.filter((kind) => kind.key === 'Occurrence'),
    causes: [{ title: 'Systematic failure', lastWhy: { Occurrence: describeLastSfaWhy(sfaWhyRows) } }],
  };
  return [...sections, sfa];
};

export const actionGroupKey = (sequence, kind) => `${sequence}::${kind}`;

/** Saved actions grouped by section and kind, oldest first. */
export const groupActions = (actions) => {
  const groups = new Map();
  [...actions]
    .sort((a, b) => Number(a.n_qly_details_no) - Number(b.n_qly_details_no))
    .forEach((row) => {
      const key = actionGroupKey(text(row.s_col_5), text(row.s_status));
      groups.set(key, [...(groups.get(key) ?? []), row]);
    });
  return groups;
};

export const EMPTY_ACTION_FORM = Object.freeze({ what: '', remarks: '', who: '', department: '', when: '' });

export const toActionForm = (row) => ({
  what: row.s_col_1 ?? '',
  remarks: row.s_col_2 ?? '',
  who: row.s_col_3 ?? '',
  department: row.s_col_9 ?? '',
  when: toDateInput(row.s_col_4),
});

/** What, Who and When are mandatory (legacy rule). Returns an error text per field. */
export const validateAction = ({ what, who, when }) => ({
  what: text(what) ? '' : 'Required',
  who: who ? '' : 'Required',
  when: when ? '' : 'Required',
});

/** The date as dd-mm-yyyy (what the rest of the app shows), or '' when there is none. */
export const formatActionDate = (value) => toLegacyDate(toDateInput(value));