/** Steps of the 8D form, in the order of the legacy tab bar (sprReport.html). */
export const EIGHT_D_TABS = Object.freeze([
  { key: 'd1', label: 'D1 Create Team' },
  { key: 'd2', label: 'D2 Problem Definition' },
  { key: 'd3', label: 'D3 Containment Action / Short Term Action' },
  { key: 'd4', label: 'D4 Cause Identification (Fish Bone)' },
  { key: 'sfa', label: 'Systematic Failure Assessment' },
  { key: 'rca', label: 'Root Cause Analysis' },
  { key: 'd5', label: 'D5 Corrective Actions / Long Term' },
  { key: 'd6', label: 'D6 Monitoring Effectiveness of Corrective Actions' },
  { key: 'd7', label: 'D7 Prevention' },
  { key: 'awareness', label: 'Problem Awareness' },
  { key: 'review', label: 'Review - Documents / Systems' },
  { key: 'closure', label: 'Problem Closure & Sign-off' },
]);


/** D2 "Problem Breakdown" rows (legacy sprReport.html #2). The names are the JSON keys the legacy reports read. */
export const PROBLEM_BREAKDOWN_FIELDS = Object.freeze([
  { name: 'problem_text', label: 'What is the problem?', hint: 'Describe Issue, What went Wrong, etc.', multiline: true },
  { name: 'when_text', label: 'When it has happened?', hint: 'Exact Date, Shift & time, Since how many days (Start and End Date), etc.', multiline: true },
  {
    name: 'where_text',
    label: 'Where it has happened?',
    hint: 'Source of problem, if in EPL - machine location, if Customer - location (RM, Filling, Inspection), in Transit, in product - location of defect in product.',
    placeholder: 'Eg. Pin points the source, describe the exact location where the issue has occurred.',
    multiline: true,
  },
  {
    name: 'impact_text',
    label: 'How much Impact?',
    hint: 'Number of units affected, No. of batches affected, Percentage of batch or Invoice, Cost of rejection, rework, scrap, or recall as applicable, etc.',
    placeholder: 'Eg. Quantifiable effect of the issue on operations & cost.',
    multiline: true,
  },
  { name: 'how_detected', label: 'How it was detected?', multiline: true },
  { name: 'who_detected', label: 'Who has detected?' },
]);

/** The legacy backend stores "<description html>__________<breakdown json>" in one column. */
export const PROBLEM_DEFINITION_SEPARATOR = '__________';

/**
 * Files allowed in the D2 description. Only images for now; PDF / Word will be added once confirmed.
 * Images are stored inside the text column, so each one is kept small (confirm the column size before raising this).
 */
export const DESCRIPTION_IMAGE_RULES = Object.freeze({
  acceptedTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  maxBytes: 1024 * 1024,
});

/**
 * D3 rows (legacy #3). `key` is the value the backend stores in s_reviw_detail for the row;
 * it must not change, otherwise rows saved by the legacy page are not found again.
 */
export const CONTAINMENT_ACTIONS = Object.freeze([
  { key: 'Tubes -', what: 'Check stock at Customer warehouse', placeholder: 'Eg. Hold Batch kept on hold for joint inspection' },
  { key: 'Checked stock on shop floor', what: 'Check stock in Own warehouse', placeholder: 'Eg. Blocked the affected batches.' },
  { key: 'Checked stock on transit', what: 'Check material in Transit', placeholder: 'Eg. Recalled the batches released from the factory' },
  { key: 'Quality Alert number', what: 'Check material In production', placeholder: 'Eg. Blocked the affected batches available on shopfloor for inspection.' },
  { key: 'SAP Update', what: 'Awareness to the team ( rapid communication on shopfloor and every touch points)', placeholder: 'Eg. Quality Alert released and awareness provided to team' },
  {
    key: 'History Folder Update',
    what: 'Risk Assessment (Similar product for the same customer and same product for different customer)',
    placeholder: 'Eg. Completed Verified the risk in other variants produced before and after this batch',
  },
  {
    key: 'Additional action',
    what: 'Additional action in place to avoid till we have root cause and CAPA done (such additional check points, increase freq etc)',
    placeholder: 'Eg. Additional checks installed to inspect 100% tubes visually.',
  },
]);


/**
 * D4 fishbone categories, in page order. `label` is also the text the backend stores for the
 * category (head1..head6 and the "+:+" part of each cause), so it must not change.
 */
export const FISHBONE_CATEGORIES = Object.freeze([
  { key: 'material', label: 'MATERIAL', suffix: 'mat' },
  { key: 'machine', label: 'MACHINE', suffix: 'mac' },
  { key: 'man', label: 'MAN', suffix: 'man' },
  { key: 'method', label: 'METHOD', suffix: 'meth' },
  { key: 'measurement', label: 'MEASUREMENT', suffix: 'meas' },
  { key: 'motherNature', label: 'MOTHER NATURE', suffix: 'mnat' },
]);
export const CAUSES_PER_CATEGORY = 3;

/** "Add more causes" window: extra causes per category and the longest "Validation of Cause" text the backend column holds. */
export const EXTRA_CAUSES_PER_CATEGORY = 10;
export const CAUSE_REMARK_MAX_LENGTH = 500;

/** Status of a cause in the cause library. `value` is what the backend stores (s_root_cause_type), so it must not change. */
export const CAUSE_CLASSIFICATIONS = Object.freeze([
  { value: 'PRIMARY', label: 'Primary Root Cause' },
  { value: 'SECONDARY', label: 'Secondary Root Cause' },
  { value: 'NOT_ROOT_CAUSE', label: 'Not a Root Cause' },
]);

/**
 * D4 Systematic Failure Assessment (legacy #SFA). The two questions are answered Yes / No.
 * These strings are stored in the database and read again by D5 and the reports, so they must not change.
 */
export const SFA_ANSWERS = Object.freeze({ YES: 'Yes', NO: 'No' });
export const SFA_CONTEXT = Object.freeze({
  STANDARD_MISSING: 'Q1_NO_STANDARD_MISSING',
  STANDARD_NOT_FOLLOWED: 'Q2_NO_STANDARD_NOT_FOLLOWED',
  NO_ACTION: 'ASSESSMENT_NO_ACTION_REQUIRED',
});
export const SFA_WHY_LEVELS = Object.freeze(['Why 1', 'Why 2', 'Why 3', 'Why 4', 'Why 5']);
export const SFA_MIN_WHYS = 3;


/** Root Cause Analysis (legacy #4): up to 5 whys for "occurrence" and 5 for "non-detection" per root cause, at least 3 of each to go on. */
export const RCA_KINDS = Object.freeze({ OCCURRENCE: 'occurrence', NON_DETECTION: 'nonDetection' });
export const RCA_WHY_NUMBERS = Object.freeze([1, 2, 3, 4, 5]);
export const RCA_MIN_WHYS = 3;

/** D5 (legacy #5): the section key the backend uses for the systematic failure assessment. */
export const SFA_SEQUENCE = 'SFA_AUTO';

/** D5 corrective actions come in two kinds; `rcaKind` is the matching why-why analysis of a root cause. */
export const CORRECTIVE_KINDS = Object.freeze([
  { key: 'Occurrence', title: 'Corrective Action (Occurrence)', hint: 'Stops the problem from happening again.', rcaKind: RCA_KINDS.OCCURRENCE },
  { key: 'Non-Detection', title: 'Corrective Action (Non-Detection)', hint: 'Makes sure the problem is caught if it happens again.', rcaKind: RCA_KINDS.NON_DETECTION },
]);