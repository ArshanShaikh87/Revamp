import { SFA_ANSWERS, SFA_CONTEXT, SFA_MIN_WHYS, SFA_WHY_LEVELS } from '../constants/eightDConstants';

const asAnswer = (value) => (Object.values(SFA_ANSWERS).includes(value) ? value : '');

/** The saved SFA row keeps Q1 in s_col_1 and Q2 in s_col_2. */
export const toAnswers = (record) => ({ q1: asAnswer(record?.s_col_1), q2: asAnswer(record?.s_col_2) });

/** What the answers mean; D5 and the reports read this text from the database. */
export const getContext = ({ q1, q2 }) => {
  if (q1 === SFA_ANSWERS.NO) return SFA_CONTEXT.STANDARD_MISSING;
  if (q1 === SFA_ANSWERS.YES && q2 === SFA_ANSWERS.NO) return SFA_CONTEXT.STANDARD_NOT_FOLLOWED;
  return SFA_CONTEXT.NO_ACTION;
};

/** The why-why analysis is needed only when the standard is missing or is not followed. */
export const isWhyRequired = (answers) => getContext(answers) !== SFA_CONTEXT.NO_ACTION;

export const getWhyHeading = ({ q1 }) => (q1 === SFA_ANSWERS.NO ? 'Why NO standard exists' : 'Why standard is NOT being followed');

/** "Why 3" -> 3 (0 when the text has no number). */
export const getLevelNumber = (level) => Number(/Why\s+(\d+)/i.exec(level ?? '')?.[1] ?? 0);

const whyOrder = (why) => Number(why.s_type_seq_no) || getLevelNumber(why.s_col_1) || SFA_WHY_LEVELS.length + 1;
export const sortWhys = (whys) => [...whys].sort((a, b) => whyOrder(a) - whyOrder(b));

/** The first level that is not used yet; "Why 1" when all are used. */
export const nextWhyLevel = (whys) => SFA_WHY_LEVELS.find((level) => !whys.some((why) => why.s_col_1 === level)) ?? SFA_WHY_LEVELS[0];

/** Message that blocks "Next" until at least SFA_MIN_WHYS whys with a description are saved (legacy validateSfaMinWhys); '' when it can go on. */
export const getNextBlock = (answers, whys) => {
  const filled = whys.filter((why) => String(why.s_col_2 ?? '').trim() !== '');
  return isWhyRequired(answers) && filled.length < SFA_MIN_WHYS ? `Complete minimum ${SFA_MIN_WHYS} why for Systematic Failure Assessment` : '';
};

/**
 * What changing one answer does (legacy radio handlers). A new Q1 answer resets Q2 and the whys;
 * Q2 = Yes removes the whys of "standard not followed". `confirm` is the question to ask first ('' = nothing is lost).
 */
export const planAnswerChange = (answers, field, value, whys) => {
  if (field === 'q1') {
    const losesData = whys.length > 0 || answers.q2 !== '';
    return { next: { q1: value, q2: '' }, clearsWhys: whys.length > 0, confirm: losesData ? 'The Q2 answer and the Why-Why data saved so far will be cleared. Continue?' : '' };
  }
  const clearsWhys = value === SFA_ANSWERS.YES && whys.length > 0;
  return { next: { ...answers, q2: value }, clearsWhys, confirm: clearsWhys ? 'The Why-Why data saved so far (standard not followed) will be cleared. Continue?' : '' };
};

/** Error text for the why form, '' when it can be saved. A level can be used once; the row being edited does not count against itself. */
export const validateWhy = ({ level, description }, whys, editingId) => {
  if (!description.trim()) return 'Please enter a description for the Why.';
  const isDuplicate = whys.some((why) => why.s_col_1 === level && String(why.n_qly_details_no) !== String(editingId ?? ''));
  return isDuplicate ? `${level} is already added. Edit it or choose another level.` : '';
};