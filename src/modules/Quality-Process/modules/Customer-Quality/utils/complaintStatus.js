import { COMPLAINT_STATUS, IN_PROGRESS_STEPS, NOT_STARTED_LABEL, SAP_DELETED_STATUS } from '../constants/customerQualityConstants';

const getInProgressLabel = (progress) => {
  const step = IN_PROGRESS_STEPS.find(({ minProgress }) => progress >= minProgress);
  return step ? step.label : NOT_STARTED_LABEL;
};

/** Returns { label, tone } for a complaint row; tone is a StatusBadge tone. */
export const getComplaintStatus = (complaint) => {
  if (complaint.s_sap_noti_status === SAP_DELETED_STATUS) {
    return { label: 'SAP Deleted', tone: 'neutral' };
  }

  switch (Number(complaint.n_status)) {
    case COMPLAINT_STATUS.COMPLETED:
      return { label: 'Completed', tone: 'success' };
    case COMPLAINT_STATUS.COMPLETED_WITHOUT_8D:
      return { label: 'Completed without 8D', tone: 'success' };
    case COMPLAINT_STATUS.NOT_COMPLETED:
      return { label: 'Not Completed', tone: 'danger' };
    case COMPLAINT_STATUS.IN_PROGRESS:
      return { label: getInProgressLabel(parseFloat(complaint.TABNO) || 0), tone: 'warning' };
    default:
      return { label: 'Unknown', tone: 'neutral' };
  }
};