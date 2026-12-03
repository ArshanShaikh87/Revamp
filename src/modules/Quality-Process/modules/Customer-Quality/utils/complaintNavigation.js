import { COMPLAINT_STATUS, CUSTOMER_QUALITY_PATHS } from '../constants/customerQualityConstants';

/** Legacy getdata()/apprr_noti_window(): in-process -> 8D form (/quality_process), everything else -> /appr_noti. */
export const getComplaintPath = (status, ncpNo) => {
  const base = Number(status) === COMPLAINT_STATUS.IN_PROGRESS ? CUSTOMER_QUALITY_PATHS.eightD : CUSTOMER_QUALITY_PATHS.approval;
  return `${base}?status=${Number(status)}&ncp=${encodeURIComponent(ncpNo)}`;
};

/** P&G complaints use their own pages in legacy. */
export const isPandGCustomer = (customerName = '') => {
  const name = customerName.toUpperCase();
  return name.includes('P&G') || name.includes('P & G');
};

/** Label of the "Next" button under the search table (legacy bind_noti). null = no button. */
export const getNextButtonLabel = (status) => {
  const value = Number(status);
  if (value === COMPLAINT_STATUS.NOT_COMPLETED) return 'Start Analysis';
  if (value === COMPLAINT_STATUS.IN_PROGRESS) return 'Start 8D';
  return null;
};