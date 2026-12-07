const opts = (labels, start = 1) => labels.map((label, i) => ({ value: String(i + start), label }));

/** Option lists of the approval page. Values and labels are copied from legacy appr_noti.html. */
export const COMPLAINT_TYPE_OPTIONS = opts(['Rejection', 'Line Stoppage', 'Feedback', 'Last Warning']);
export const COMPLAINT_DUE_OPTIONS = opts(['Defect', 'Quality failure', 'OTIF failure', 'Sales', 'NPD', 'C&I']);
export const COMPLAINT_NATURE_OPTIONS = opts(['Quality', 'Logistic', 'Service']);
export const BUSINESS_CENTER_OPTIONS = [
  { value: '4', label: 'Laminatube' },
  { value: '2', label: 'Plastic' },
  { value: '3', label: 'Injection Moulding' },
];
export const PROCESS_OPTIONS = opts([
  'Blown film', 'Lamination', 'Slitting', 'Injection Moulding', 'Letter press printing', 'Flexo printing',
  'Digital printing', 'Supplier - Caps', 'Supplier - RM', 'Transportation Issue', 'Tubing', 'Labeling', 'Foiling',
  'Silk screen Printing',
]);
export const CUSTOMER_RISK_OPTIONS = opts(['High', 'Medium', 'Low', 'Lost']);
export const EIGHT_D_OPTIONS = [{ value: '1', label: 'Yes' }, { value: '0', label: 'No' }];

/** Fallback when the defect-class API returns nothing (legacy had these three hardcoded). */
export const DEFECT_CLASS_FALLBACK = ['CTQ', 'Major', 'Minor'];

/** "No 8D" is only allowed for these defect categories (legacy getForm8D_appr). */
export const NO_8D_CATEGORIES = ['Despatch/ Service', 'Packing', 'Sales Related', 'SAP Masterdata', 'Transit Damges'];

export const EMPTY_NO_8D_JSON = JSON.stringify({
  containment: [],
  corrective_Occurrence: [],
  corrective_Non_detection: [],
  effectiveness: [],
  root_cause: { non_detection: '', occurrence: '' },
});