import api from '../apiClient';
import { CREATED_BY_FILTER_PLANT_ID } from '../../modules/Customer-Quality/constants/customerQualityConstants';
import { toLegacyDate, getFiscalYear } from '../../modules/Customer-Quality/utils/dateUtils';

const QL_PRO = '/qlPro';

/** Backend answers with an array; anything else is treated as "no rows". */
const asList = (response) => (Array.isArray(response) ? response : []);

/**
 * Maps the search form values to the payload get_cmplt_data expects.
 * ncpno and createdBy must always be sent (even empty): the backend compares them with ''.
 */
const buildSearchPayload = ({ userId, eightDAdminFlag, filters }) => ({
  uid: userId,
  ncpno: '',
  ncpno_filter: filters.ncpNumber.trim(),
  n_status: filters.status,
  fdate: toLegacyDate(filters.fromDate),
  tdate: toLegacyDate(filters.toDate),
  createdBy: filters.createdBy,
  n_chk: false,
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
  return asList(names).map((row) => row.s_sap_created_by);
};