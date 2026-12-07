import api from '../apiClient';

const QL_PRO = '/qlPro';
const asList = (response) => (Array.isArray(response) ? response : []);

/** Defect Category dropdown (legacy getDefect_cat_list). */
export const getDefectCategories = async (signal) =>
  asList(await api.get(`${QL_PRO}/getDefect_cat_list`, {}, { signal })).map((row) => row.s_defect_cat_name);

/** Defect Type dropdown for one category (legacy get_defectTypList). */
export const getDefectTypes = async (category, signal) =>
  asList(await api.postJson(`${QL_PRO}/get_defectTypList`, { defect_cat: category }, { signal })).map((row) => row.s_defect_typ);

/** Defect Class dropdown for a category + type (legacy get_defectClsList). */
export const getDefectClasses = async (category, type, signal) =>
  asList(await api.postJson(`${QL_PRO}/get_defectClsList`, { defect_cat: category, defect_typ: type }, { signal })).map((row) => row.s_defect_cls);

/** Saves the preliminary complaint details (legacy fill_data_appr). */
export const saveApproval = (payload) => api.postJson(`${QL_PRO}/fill_data_appr`, payload);