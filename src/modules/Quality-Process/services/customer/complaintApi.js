import api from '../apiClient';
import { CREATED_BY_FILTER_PLANT_ID } from '../../modules/Customer-Quality/constants/customerQualityConstants';
import { toLegacyDate, toReportDate, getFiscalYear, getFiscalYearRange } from '../../modules/Customer-Quality/utils/dateUtils';

const QL_PRO = '/qlPro';

/** Backend answers with an array; anything else is treated as "no rows". */
const asList = (response) => (Array.isArray(response) ? response : []);

/**
 * Maps the search form values to the payload get_cmplt_data expects.
 * ncpno and createdBy must always be sent (even empty): the backend compares them with ''.
 */
const buildSearchPayload = ({ userId, eightDAdminFlag, filters }) => ({
  uid: userId,
  plant: filters.plant,
  cust_nm: filters.customerName.trim(),
  ncpno: '',
  ncpno_filter: filters.ncpNumber.trim(),
  n_status: filters.status,
  fdate: toLegacyDate(filters.fromDate),
  tdate: toLegacyDate(filters.toDate),
  createdBy: filters.createdBy,
  n_chk: Boolean(filters.adminCheck),
  N_8D_ADMIN: eightDAdminFlag,
  cusIndex: 0,
  fyscal_year: getFiscalYear(),
});

/** Complaints for the "Search and Start 8D" tab. */
export const searchComplaints = async (searchParams, signal) => {
  const response = await api.postForm(`${QL_PRO}/get_cmplt_data`, { data: buildSearchPayload(searchParams) }, { signal });
  return asList(response);
};

/**
 * Names for the "Created By" filter.
 * Returns null when the user has no access to the filter, otherwise the list of names.
 */
export const getCreatedByOptions = async (userId, signal) => {
  const access = await api.postForm(`${QL_PRO}/getpolandAccess`, { uid: userId }, { signal });
  if (asList(access).length !== 1) return null;

  const names = await api.postForm(`${QL_PRO}/getCreatedNames`, { locId: CREATED_BY_FILTER_PLANT_ID }, { signal });
  // DB may hold NULL created_by rows; keep only real names so the dropdown stays valid.
  return asList(names).map((row) => row.s_sap_created_by).filter(Boolean);
};

/** Plant codes for the "Plant" filter (legacy plant_drpdwn). */
export const getPlantOptions = async (signal) => {
  const rows = await api.postForm(`${QL_PRO}/plant_drpdwn`, {}, { signal });
  return asList(rows).map((row) => String(row.N_LOCATION_ID));
};

/** Header details of one notification for the "View" modal (legacy noti_data). Returns the first row or null. */
export const getComplaintDetail = async (ncpNo, signal) => {
  const rows = await api.get(`${QL_PRO}/noti_data`, { id: ncpNo }, { signal });
  return asList(rows)[0] ?? null;
};

/** "Completed Notifications" tab. Empty dates = current fiscal year (decided by the backend from frmyr/toyr). */
export const getCompletedComplaints = async ({ userId, fromDate, toDate }, signal) => {
  const { fromYear, toYear } = getFiscalYearRange();
  const rows = await api.get(
    `${QL_PRO}/completed_noti`,
    { uid: userId, frm_date: toLegacyDate(fromDate), to_date: toLegacyDate(toDate), frmyr: fromYear, toyr: toYear },
    { signal }
  );
  return asList(rows);
};

/** Report tab (legacy filter_report). Select values are 0 when empty; dates use the "NaN-NaN-NaN" marker. */
export const getComplaintReport = async ({ userId, filters }, signal) => {
  const rows = await api.postForm(
    `${QL_PRO}/filter_report`,
    {
      s_application_ctgry: filters.businessCenter || 0,
      S_Process_type: filters.processType || 0,
      s_region: filters.region.trim(),
      s_loc_no: filters.plant.trim(),
      s_cust_name: filters.customerName.trim(),
      s_prdct_nm: filters.productName.trim(),
      s_sap_noti_no: filters.sapNotificationNo.trim(),
      s_invo_no: filters.invoiceNo.trim(),
      s_cmplt_due_to: filters.complaintDueTo.trim(),
      s_cust_risk_asmnt: filters.customerRisk.trim(),
      fdate: toReportDate(filters.fromDate),
      tdate: toReportDate(filters.toDate),
      uid: userId,
    },
    { signal }
  );
  return asList(rows);
};

/** True when a completed complaint already has its 8D report data (legacy get_qlty_data). */
export const hasReportData = async (ncpNo) => {
  const rows = await api.postJson(`${QL_PRO}/get_qlty_data`, { id: ncpNo });
  return asList(rows).length > 0;
};