import { CONTAINMENT_ACTIONS, PROBLEM_BREAKDOWN_FIELDS } from '../constants/eightDConstants';
import { formatActionDate } from './correctiveActions';
import { parseProblemDefinition } from './problemDefinition';

const text = (value) => String(value ?? '').trim();

/** What the report shows for a value that was never filled. */
export const EMPTY_CELL = '-';
export const orDash = (value) => text(value) || EMPTY_CELL;

/** The link is "?status=0_<ncp>" (legacy); a plain "ncp" parameter is accepted too. */
export const parseReportTarget = (params) => {
  const match = /^(\d+)_(.+)$/.exec(params.status ?? '');
  return { status: match?.[1] ?? '', ncpNo: match?.[2] ?? params.ncp ?? '' };
};

export const PROBLEM_SCOPES = Object.freeze(['New', 'Existing', 'Reopened']);
/** `value` is what the backend stores ("Asthetic" is spelled like that in the database). */
export const PROBLEM_SEVERITIES = Object.freeze([
  { value: 'Safety', label: 'Safety' },
  { value: 'Regulatory', label: 'Regulatory' },
  { value: 'Functional', label: 'Functional' },
  { value: 'Asthetic', label: 'Aesthetic' },
  { value: 'Others', label: 'Others' },
]);

/** D1: every user of the notification once (by name, ignoring case), with the department. */
export const toTeamRows = (rows) => {
  const seen = new Set();
  return rows.flatMap((row) => {
    const name = text(row.s_user_name);
    if (!name || seen.has(name.toLowerCase())) return [];
    seen.add(name.toLowerCase());
    return [{ name, department: text(row.s_dept) }];
  });
};

/** D3: saved containment actions as report rows. */
export const toContainmentRows = (actions) =>
  actions.map((row, index) => ({
    number: index + 1,
    what: CONTAINMENT_ACTIONS.find((action) => action.key === row.s_reviw_detail)?.what ?? text(row.s_reviw_detail),
    when: formatActionDate(row.s_col_2),
    who: text(row.s_col_3),
    department: text(row.s_col_9),
    remarks: text(row.s_col_4),
  }));

/** Rich text -> plain text with line breaks. The stored html is typed by users, so it is never put into the page as html. */
export const htmlToText = (html) => {
  const withBreaks = String(html ?? '').replace(/<br\s*\/?>|<\/(p|div|li|h[1-6])>/gi, '\n');
  return (new DOMParser().parseFromString(withBreaks, 'text/html').body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim();
};

const SAFE_IMAGE_SOURCE = /^(data:image\/|https?:\/\/|\/)/i;

/** D2: the description text, its images and the six breakdown answers of the stored problem definition. */
export const toReportProblem = (stored) => {
  const { descriptionHtml, images, breakdown } = parseProblemDefinition(stored);
  return {
    description: htmlToText(descriptionHtml),
    images: images.filter((source) => SAFE_IMAGE_SOURCE.test(source)),
    breakdown: PROBLEM_BREAKDOWN_FIELDS.map(({ name, label }) => ({ label, value: breakdown[name] })),
  };
};