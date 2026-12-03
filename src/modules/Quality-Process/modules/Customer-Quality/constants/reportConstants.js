/** Labels used by the Report tab (copied from the legacy filter_report renderers). */
export const BUSINESS_CENTER_FILTER_OPTIONS = [
  { value: '1', label: 'Laminatube' },
  { value: '2', label: 'Plastic' },
  { value: '3', label: 'Injection moulding' },
];

export const PROCESS_FILTER_OPTIONS = [
  'Blown film', 'Lamination', 'Slitting', 'Injection Moulding', 'Letter press printing', 'Flexo printing',
  'Digital printing', 'Supplier - Caps', 'Supplier - Box', 'Supplier - transport', 'Tubing', 'Labeling', 'Foiling',
].map((label, i) => ({ value: String(i + 1), label }));

export const BUSINESS_CENTER_LABELS = { 2: 'Plastic', 3: 'Injection Moulding', 4: 'Lami-Tube' };
export const PROCESS_LABELS = {
  1: 'Blown film', 2: 'Lamination', 3: 'Slitting', 4: 'Injection Moulding', 5: 'Letter press printing',
  6: 'Flexo printing', 7: 'Digital printing', 8: 'Supplier - Caps', 9: 'Supplier - Box',
  10: 'Transportation Issue', 11: 'Tubing', 12: 'Labeling', 13: 'Foiling', 14: 'Silk screen Printing',
};
export const COMPLAINT_TYPE_LABELS = { 1: 'Rejection', 2: 'Line Stoppage', 3: 'Feedbacks', 4: 'Last Warning' };
export const COMPLAINT_NATURE_LABELS = { 1: 'Quality', 2: 'Logistic', 3: 'Service' };
export const COMPLAINT_DUE_LABELS = { 1: 'Defect', 2: 'Quality failure', 3: 'Service', 4: 'Sales', 5: 'NPD', 6: 'C&I' };
export const COST_RISK_LABELS = { 1: 'High', 2: 'Medium', 3: 'Low', 4: 'Lost' };
export const REPORT_STATUS_LABELS = { 0: 'Completed', 9: 'Completed without 8D', 1: 'Pending', 2: 'In Progress' };

export const EMPTY_REPORT_FILTERS = Object.freeze({
  businessCenter: '', region: '', plant: '', processType: '',
  customerName: '', productName: '', sapNotificationNo: '', invoiceNo: '',
  complaintDueTo: '', customerRisk: '', fromDate: '', toDate: '',
});