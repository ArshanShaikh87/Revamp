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