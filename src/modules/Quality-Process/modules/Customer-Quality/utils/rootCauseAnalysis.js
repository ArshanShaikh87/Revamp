import { RCA_KINDS, RCA_MIN_WHYS, RCA_WHY_NUMBERS } from '../constants/eightDConstants';

/** s_col_{why} / s_col_{description} of Why 1..5, per kind (the column numbers are the legacy table's). */
const COLUMN_PAIRS = {
  [RCA_KINDS.OCCURRENCE]: [[2, 3], [4, 5], [6, 7], [8, 9], [10, 11]],
  [RCA_KINDS.NON_DETECTION]: [[16, 17], [18, 19], [20, 21], [26, 27], [28, 29]],
};
/** The backend stores non-detection levels as "Why 8" .. "Why 12" (the screen shows them as Why 1..5). */
const STORED_OFFSET = { [RCA_KINDS.OCCURRENCE]: 0, [RCA_KINDS.NON_DETECTION]: 7 };

const text = (value) => String(value ?? '').trim();

/** Level text the backend expects for why number 1..5 of a kind. */
export const toStoredLevel = (kind, number) => `Why ${number + STORED_OFFSET[kind]}`;

/** Saved whys of one kind: [{ number, label, description }] (a why counts when it has a level and a description). */
export const getWhys = (row, kind) =>
  COLUMN_PAIRS[kind]
    .map(([whyColumn, descColumn], index) => ({ number: index + 1, label: `Why ${index + 1}`, hasLevel: text(row[`s_col_${whyColumn}`]) !== '', description: text(row[`s_col_${descColumn}`]) }))
    .filter((why) => why.hasLevel && why.description)
    .map(({ number, label, description }) => ({ number, label, description }));

/** The why to fill next: the first one without a description (0 when all five are filled). */
export const nextWhyNumber = (row, kind) => {
  const index = COLUMN_PAIRS[kind].findIndex(([, descColumn]) => text(row[`s_col_${descColumn}`]) === '');
  return index === -1 ? 0 : RCA_WHY_NUMBERS[index];
};

/** The "Contribution" line some root causes carry (legacy s_col_22 / s_col_23). */
export const getContribution = (row) => (text(row.s_col_22) === 'Contribution' ? text(row.s_col_23) : null);

/** PRIMARY / SECONDARY from the cause library; old rows without it use s_col_25 (1 / 2). null = not a root cause. */
export const readCause = (row) => {
  const saved = text(row.s_root_cause_type).toUpperCase();
  if (saved === 'PRIMARY' || saved === 'SECONDARY') return { rank: saved, saved: true };
  if (!saved && ['1', '2'].includes(String(row.s_col_25))) return { rank: String(row.s_col_25) === '1' ? 'PRIMARY' : 'SECONDARY', saved: false };
  return null;
};

export const getCauseLabel = ({ rank, saved }) => (saved ? `${rank} ROOT CAUSE` : 'ROOT CAUSE');

const rankOrder = ({ rank }) => (rank === 'PRIMARY' ? 0 : 1);

/** Root-cause rows -> sections (one per s_type_seq_no, primary causes first) of [{ row, cause }]. */
export const buildSections = (rows) => {
  const causes = rows.map((row) => ({ row, cause: readCause(row) })).filter((item) => item.cause);
  causes.sort((a, b) => rankOrder(a.cause) - rankOrder(b.cause));

  const sections = [];
  let key = 'Other';
  causes.forEach((item) => {
    key = text(item.row.s_type_seq_no) || key; // a row without a section stays in the one before it
    let section = sections.find((s) => s.key === key);
    if (!section) {
      section = { key, label: key, causes: [] };
      sections.push(section);
    }
    section.causes.push(item);
  });
  return sections;
};

const KIND_NAMES = { [RCA_KINDS.OCCURRENCE]: 'Occurrence', [RCA_KINDS.NON_DETECTION]: 'Non-Detection' };

/** Message that blocks "Next" until every saved root cause has 3 occurrence and 3 non-detection whys (legacy validateWhyAnalysis); '' = can go on. */
export const getNextBlock = (rows) => {
  const problems = [];
  rows.forEach((row) => {
    const cause = readCause(row);
    if (!cause?.saved) return;
    Object.values(RCA_KINDS).forEach((kind) => {
      const done = getWhys(row, kind).length;
      if (done < RCA_MIN_WHYS) {
        problems.push(`${cause.rank === 'PRIMARY' ? 'Primary' : 'Secondary'} Root Cause "${text(row.s_col_1)}": ${KIND_NAMES[kind]} has ${done} Why(s), minimum ${RCA_MIN_WHYS} required.`);
      }
    });
  });
  return problems.length ? `Please complete the minimum Why-Why analysis before proceeding. ${problems.join(' ')}` : '';
};