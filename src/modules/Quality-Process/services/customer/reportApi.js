import api from '../apiClient';

const QL_PRO = '/qlPro';

const asList = (response) => (Array.isArray(response) ? response : []);

/** Report: every row of tbl_qlty_user of a notification (D1 team and the users of the other steps) (legacy get_member_data). */
export const getReportTeamRows = async (ncpNo, signal) => asList(await api.get(`${QL_PRO}/get_member_data`, { id: ncpNo }, { signal }));

/** Report: all batches of a delivery with their production details (legacy getBatchByDeli_noChk). */
export const getReportBatches = async (deliveryNo, signal) => asList(await api.get(`${QL_PRO}/getBatchByDeli_noChk`, { id: deliveryNo }, { signal }));