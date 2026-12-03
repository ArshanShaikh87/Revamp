/** Base URL of the Customer Quality module (mounted under /quality_process). */
export const CUSTOMER_QUALITY_BASE_PATH = '/quality_process/customer-quality';

/** n_status values stored in tbl_qlt_notifi. */
export const COMPLAINT_STATUS = Object.freeze({
  COMPLETED: 0,
  NOT_COMPLETED: 1,
  IN_PROGRESS: 2,
  COMPLETED_WITHOUT_8D: 9,
});

/** s_sap_noti_status value for notifications deleted in SAP. */
export const SAP_DELETED_STATUS = 'DELETED';

/** Status options of the search form (legacy allowed only these two). */
export const SEARCH_STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: String(COMPLAINT_STATUS.NOT_COMPLETED), label: 'Pending' },
  { value: String(COMPLAINT_STATUS.IN_PROGRESS), label: 'In Process' },
];

/**
 * Progress label of an in-progress complaint, derived from the TABNO column.
 * Checked from the highest threshold down. Values are copied from the legacy page.
 * NOTE: legacy shows "D3 Completed" for both 19.98 and 29.97; kept as-is for parity.
 */
export const IN_PROGRESS_STEPS = [
  { minProgress: 100, label: 'D8 Completed' },
  { minProgress: 89.91, label: 'D7 Completed' },
  { minProgress: 69.93, label: 'D6 Completed' },
  { minProgress: 59.94, label: 'D5 Completed' },
  { minProgress: 49.95, label: 'Root Cause Analysis Completed' },
  { minProgress: 39.96, label: 'D4 Completed (Fishbone)' },
  { minProgress: 29.97, label: 'D3 Completed' },
  { minProgress: 19.98, label: 'D3 Completed' },
  { minProgress: 9.99, label: 'D2 Completed' },
  { minProgress: 0.01, label: 'D1 Completed' },
];
export const NOT_STARTED_LABEL = 'D1 In Progress';

/** Plant whose users may filter the list by "Created By" (tbl_custqulity_access.N_PLANT). */
export const CREATED_BY_FILTER_PLANT_ID = 4301;

/** Notification numbers: letters, digits, "-" and "_" only (keeps odd characters out of the query). */
export const NCP_NUMBER_PATTERN = /^[A-Za-z0-9_-]*$/;

export const DEFAULT_SEARCH_FILTERS = Object.freeze({
  plant: '',
  customerName: '',
  adminCheck: false,
  ncpNumber: '',
  status: '',
  fromDate: '',
  toDate: '',
  createdBy: '',
});

/** localStorage "8D_ADMIN" value for corporate admins (extra tabs + "Check for Admin"). */
export const EIGHT_D_ADMIN_VALUE = '1';

/** Targets of the legacy pages (/quality_process, /appr_noti, /pro_report_display ...). Built in later steps. */
export const CUSTOMER_QUALITY_PATHS = Object.freeze({
  eightD: `${CUSTOMER_QUALITY_BASE_PATH}/eight-d`,
  approval: `${CUSTOMER_QUALITY_BASE_PATH}/approval`,
  report: `${CUSTOMER_QUALITY_BASE_PATH}/report`,
  reportWithout8D: `${CUSTOMER_QUALITY_BASE_PATH}/report-without-8d`,
  form: `${CUSTOMER_QUALITY_BASE_PATH}/form`, // + /pg | /upload | /src | /upload-view
});

/** SOP pdf shown in the Guide tab (copy it to public/docs/). */
export const GUIDE_PDF_URL = '/docs/SOP_DMS_Complaint_8D_anlaysis.pdf';

/** Backend sends "#" when a complaint has no defect text. */
export const EMPTY_DEFECT_TEXT_MARKER = '#';