import {
  BUSINESS_CENTER_LABELS, COMPLAINT_DUE_LABELS, COMPLAINT_NATURE_LABELS, COMPLAINT_TYPE_LABELS,
  COST_RISK_LABELS, PROCESS_LABELS, REPORT_STATUS_LABELS,
} from '../../constants/reportConstants';

const dash = (value) => (value !== undefined && value !== null && String(value).trim() !== '' ? String(value) : '--');
const yesNo = (value) => (Number(value) === 1 ? 'Yes' : 'No');
const fromMap = (map, value) => map[Number(value)] ?? '--';

/** rootCause / rootCause1 come as "a|b::c|d"; legacy showed the unique values of one position as a list. */
const uniqueParts = (value, index) => {
  if (!value || !String(value).trim()) return '--';
  const parts = String(value).split('::').map((entry) => entry.split('|')[index]);
  return [...new Set(parts)].join(', ');
};

const simple = (key, label) => ({ key, label, sortable: true, text: (row) => dash(row[key]) });
const mapped = (key, label, map) => ({ key, label, text: (row) => fromMap(map, row[key]) });
const yn = (key, label) => ({ key, label, text: (row) => yesNo(row[key]) });

/** The 40 columns of legacy #tbodyData, in the same order. text(row) feeds both the table and the CSV export. */
export const REPORT_COLUMNS = [
  simple('s_application_ctgry', 'Customer Category'),
  simple('s_year', 'Year'),
  simple('s_month', 'Month'),
  simple('ncp_no', 'SAP Noti. No.'),
  simple('s_region', 'Region'),
  simple('Plant_name', 'Plant Name'),
  mapped('n_bussi_center', 'Bussiness Center', BUSINESS_CENTER_LABELS),
  mapped('n_proces_name', 'Process Name', PROCESS_LABELS),
  simple('s_cust_name', 'Customer Name'),
  {
    key: 'complaintDescription',
    label: 'Complaint Description',
    text: (row) => (dash(row.s_damage_code) === '--' && dash(row.s_damage_code_desc) === '--' ? '--' : `${row.s_damage_code} : ${row.s_damage_code_desc}`),
  },
  mapped('n_comp_type', 'Complaint Type', COMPLAINT_TYPE_LABELS),
  mapped('n_comp_natu', 'Nature of complaint', COMPLAINT_NATURE_LABELS),
  mapped('n_comp_due', 'Complaint due to', COMPLAINT_DUE_LABELS),
  yn('n_comp_samp', 'Complaint sample received?'),
  simple('s_compl_on_mat_desc', 'Product Name'),
  simple('s_compl_on_mat_code', 'Product Id'),
  simple('s_lot_suppl', 'Lot supplied (Qty)'),
  simple('s_defect_qnty', 'Defective Qty'),
  simple('s_defect_val', 'Defective Value'),
  simple('s_diameter', 'Diameter'),
  simple('s_laminate_stuct', 'Laminate Structure'),
  simple('s_operation_name', 'Operation Name'),
  simple('s_operator_name', 'Operator Name'),
  simple('s_inspectr_name', 'Inspector Name'),
  simple('workcenters', 'Work center /Machine no'),
  simple('production_dets', 'Production date'),
  simple('shifts', 'Shift'),
  { key: 'rootCauseText', label: 'Root cause', text: (row) => uniqueParts(row.rootCause, 0) },
  { key: 'correctiveAction', label: 'Corrective action', text: (row) => uniqueParts(row.rootCause, 1) },
  { key: 'responsible', label: 'Responsible', text: (row) => uniqueParts(row.rootCause1, 0) },
  { key: 'targetDate', label: 'Target Date', text: (row) => uniqueParts(row.rootCause1, 1) },
  mapped('n_cost_risk', 'Customer Risk Assesment', COST_RISK_LABELS),
  simple('s_total_time', 'Complaint Duration'),
  simple('s_closure_date', 'Closure Date'),
  mapped('n_status', '8D Status', REPORT_STATUS_LABELS),
  yn('n_8d_approval', '8D Initiated in DMS(Y/N)'),
  // Legacy rendered an unfinished popup table here (blank when a reason exists); we only flag that one exists.
  { key: 's_no_reasion_8d', label: 'Reason For Not Initiated For 8D', text: (row) => (row.s_no_reasion_8d && String(row.s_no_reasion_8d).trim() ? 'See report' : '--') },
  yn('n_keep_retained_sample', 'Do we keep retained sample(Y/N)'),
  yn('n_keep_retained_sample_checked', 'Retained samples checked (Y/N)'),
  yn('n_prod_log_book_radio', 'Production log book checked (Y/N)'),
];