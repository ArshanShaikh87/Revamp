import { COMPLAINT_STATUS } from '../constants/customerQualityConstants';
import { PROBLEM_BREAKDOWN_FIELDS, PROBLEM_DEFINITION_SEPARATOR } from '../constants/eightDConstants';

const EMPTY_BREAKDOWN = Object.freeze(Object.fromEntries(PROBLEM_BREAKDOWN_FIELDS.map(({ name }) => [name, ''])));
const EMPTY_EDITOR_HTML = '<p><br></p>';

/** Flags the backend stores as "1,0,1,..." in these columns; the order is the one insertQlNoti expects. */
const ATTACHMENT_FLAGS = ['chkPS', 'chkTC', 'chkPA', 'chkCC', 'chkOC'];
const ROOT_ANALYSIS_FLAGS = ['chkROOT', 'chkB', 'chkPPA', 'chkHIs', 'chkIFB', 'chkSPP', 'chkCCC'];

const parseJsonObject = (text) => {
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const IMAGE_TAG = /<img\b[^>]*?\bsrc="([^"]+)"[^>]*>/gi;
const EMPTY_PARAGRAPH = /<p>\s*<\/p>/gi;

/** Pulls the <img> tags out of the description: returns the text without them and the image sources. */
const splitImages = (html) => {
  const images = [...html.matchAll(IMAGE_TAG)].map((match) => match[1]);
  return { text: html.replace(IMAGE_TAG, '').replace(EMPTY_PARAGRAPH, ''), images };
};

/** Puts the images back at the end of the description, the way the legacy reports read them. */
export const mergeImages = (html, images) => {
  const text = html === EMPTY_EDITOR_HTML ? '' : html;
  return `${text}${images.map((src) => `<p><img src="${src}"></p>`).join('')}`;
};

/** Splits the stored column into description text, images and the six breakdown answers. Never throws. */
export const parseProblemDefinition = (stored) => {
  const [description = '', json = ''] = String(stored ?? '').split(PROBLEM_DEFINITION_SEPARATOR);
  const saved = parseJsonObject(json.replace(/^undefined/, '')); // old records can start with the text "undefined"
  const breakdown = Object.fromEntries(PROBLEM_BREAKDOWN_FIELDS.map(({ name }) => [name, String(saved[name] ?? '')]));
  const { text, images } = splitImages(description === 'undefined' ? '' : description);
  return { descriptionHtml: text, images, breakdown };
};

/** Returns a message for the first empty breakdown answer, or '' when all are filled. */
export const validateBreakdown = (breakdown) => {
  const missing = PROBLEM_BREAKDOWN_FIELDS.find(({ name }) => !(breakdown[name] ?? '').trim());
  return missing ? `Please fill in "${missing.label}".` : '';
};

/** "1,0,1" -> { chkPS: true, chkTC: false, ... }. Missing values count as ticked, like the backend does. */
const toFlags = (stored, names) => {
  const values = String(stored ?? '').split(',');
  return Object.fromEntries(names.map((name, index) => [name, values[index] !== '0']));
};

const todayIso = () => new Date().toLocaleDateString('en-CA');

/**
 * The first save inserts the row with the text as it is, so an apostrophe would break the SQL
 * (later saves are escaped by the backend). Typographic apostrophes avoid that.
 */
export const straightenApostrophes = (text) => text.replaceAll("'", '\u2019');

/**
 * Payload of insertQlNoti for the D2 save. The backend rewrites the whole record,
 * so everything D2 does not edit is sent back unchanged from the loaded record.
 */
/**
 * Payload of insertQlNoti. The backend rewrites the whole record, so everything a step does not edit
 * is sent back unchanged from the loaded record; `changes` goes on top.
 */
export const buildRecordPayload = ({ record, userId, changes = {} }) => ({
  NCP_ref: record.s_ncp_no,
  NCP_ref_date: record.d_cmplt_rcv_date ?? '',
  problemScope: record.s_problem_scope ?? '',
  problemSeverity: record.s_problem_severity ?? '',
  Inhouse: record.s_problem_in_house ?? '',
  customer: record.s_problem_by_customer ?? '',
  other: record.s_problem_by_other ?? '',
  cp: record.n_cp ?? '',
  cpk: record.n_cpk ?? '',
  ppm: record.s_present_ppm ?? '',
  pars: record.s_pro_audit_rating_score ?? '',
  problem_break_down: record.s_problem_break_down ?? '',
  ...toFlags(record.s_attachments, ATTACHMENT_FLAGS),
  ...toFlags(record.s_root_analysis, ROOT_ANALYSIS_FLAGS),
  editorDesc: record.s_problem_defination ?? '',
  step: '',
  status: COMPLAINT_STATUS.IN_PROGRESS,
  uid: userId,
  tym: todayIso(),
  s_closure_date: record.s_closure_date ?? '',
  ...changes,
});

/** Payload of the D2 save: the description and the breakdown on top of the unchanged record. */
export const buildProblemDefinitionPayload = ({ record, userId, descriptionHtml, breakdown }) => {
  const html = descriptionHtml === EMPTY_EDITOR_HTML ? '' : descriptionHtml.trim();
  const isFirstSave = !record.s_ncp_ref_no;
  const text = `${html}${PROBLEM_DEFINITION_SEPARATOR}${JSON.stringify({ ...EMPTY_BREAKDOWN, ...breakdown })}`;
  return buildRecordPayload({ record, userId, changes: { editorDesc: isFirstSave ? straightenApostrophes(text) : text } });
};

/** User friendly reason for a failed save. */
export const getSaveErrorMessage = (error) =>
  JSON.stringify(error?.data ?? '').includes('Data too long')
    ? 'The description is too large. Please remove or shrink the images and try again.'
    : 'Could not save the problem definition. Please try again.';