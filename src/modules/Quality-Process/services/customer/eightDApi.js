import { buildProblemDefinitionPayload } from '../../modules/Customer-Quality/utils/problemDefinition';
import { buildAwarenessPayload } from '../../modules/Customer-Quality/utils/problemAwareness';
import api, { buildUrl } from '../apiClient';
import { buildCompletionPayload } from '../../modules/Customer-Quality/utils/closure';

const QL_PRO = '/qlPro';

/** Backend answers with an array; anything else is treated as "no rows". */
const asList = (response) => (Array.isArray(response) ? response : []);

/** Legacy type stored for D1 team rows in tbl_qlt_user (the spelling is the one in the database). */
export const TEAM_MEMBER_TYPE = 'CREAETEAM';

/** Legacy write endpoints answer { message: 'Success' }; anything else means the change was not saved. */
const assertSuccess = (response) => {
  if (response?.message !== 'Success') throw new Error('Request was not successful');
  return response;
};

/** Today as YYYY-MM-DD in the user's own time zone. */
const today = () => new Date().toLocaleDateString('en-CA');

/** D1: members of the team of one notification (legacy get_member_data, only the CREAETEAM rows). */
export const getTeamMembers = async (ncpNo, signal) => {
  const rows = await api.get(`${QL_PRO}/get_member_data`, { id: ncpNo }, { signal });
  return asList(rows).filter((row) => row.s_type === TEAM_MEMBER_TYPE);
};

/**
 * D1: adds a team member, or updates one when memberId is given (legacy add_qlty_user).
 * The backend inserts when n_user_no is '' and updates the row otherwise.
 */
export const saveTeamMember = async ({ ncpNo, userId, memberId, name, department, plant }) =>
  assertSuccess(
    await api.postJson(`${QL_PRO}/add_qlty_user`, {
      col1: name,
      col2: department,
      col3: plant,
      col4: TEAM_MEMBER_TYPE,
      col5: today(),
      n_user_no: memberId ?? '',
      s_ncp_no: ncpNo,
      uid: userId,
    })
  );

/** D1: removes one team member (legacy rm_user). */
export const removeTeamMember = async (memberId) => assertSuccess(await api.postJson(`${QL_PRO}/rm_user`, { id: memberId }));

/** Names for the "who" dropdowns of the 8D form: the e-mail ids of all users (legacy get_custcom_ReportPerson). */
export const getEmployeeOptions = async (signal) => {
  const rows = await api.postJson('/ComplaintRoutes/get_custcom_ReportPerson', {}, { signal });
  // The users table can repeat an e-mail id (in other letter case, or padded with spaces); the dropdown needs each user once.
  const byLowerCase = new Map();
  asList(rows).forEach((row) => {
    const email = String(row.S_EMAIL_ID ?? '').trim();
    if (email && !byLowerCase.has(email.toLowerCase())) byLowerCase.set(email.toLowerCase(), email);
  });
  return [...byLowerCase.values()];
};
/** Department of a user, or '' when it is not known (legacy getUserDept). */
export const getUserDepartment = async (userName, signal) => {
  const response = await api.postJson(`${QL_PRO}/getUserDept`, { user_name: userName }, { signal });
  return response?.success ? response.s_dept || '' : '';
};
/** D2: the saved 8D record of a notification, or null when the notification is not found (legacy getByIDQlNoti). */
export const getEightDRecord = async (ncpNo, signal) => {
  const response = await api.postJson(`${QL_PRO}/getByIDQlNoti`, { id: ncpNo }, { signal });
  return asList(asList(response)[0])[0] ?? null;
};

/** D2: saves the problem definition (legacy getNotiFicationDet -> insertQlNoti). */
export const saveProblemDefinition = (data) => api.postJson(`${QL_PRO}/insertQlNoti`, buildProblemDefinitionPayload(data));
/** Problem Awareness: saves scope, severity, source and process history (legacy getNotiFicationDet -> insertQlNoti). */
export const saveProblemAwareness = (data) => api.postJson(`${QL_PRO}/insertQlNoti`, buildAwarenessPayload(data));

/** Type stored for D3 rows in the detail table. */
export const CONTAINMENT_TYPE = 'CA';

/** D3: saved containment actions of a notification (legacy getDetailTable, only the CA rows). */
export const getContainmentActions = async (ncpNo, signal) => {
  const rows = await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal });
  return asList(rows).filter((row) => row.s_type === CONTAINMENT_TYPE);
};

/** D3: saves one row; the backend updates it when detailId is given and inserts it otherwise (legacy addActionCA_qp). */
export const saveContainmentAction = ({ ncpNo, actionKey, detailId, when, who, department, remarks }) =>
  api.postJson(`${QL_PRO}/addActionCA_qp`, {
    s_reviw_detail: actionKey,
    col2: when,
    col3: who,
    col4: remarks,
    s_ncp_no: ncpNo,
    s_type: CONTAINMENT_TYPE,
    idd: detailId ?? '',
    SELCT_1: '',
    dept_col: department,
  });

/** D3: tells the assigned users that actions are waiting for them (legacy sendAssignedMail). */
export const sendAssignedMail = ({ ncpNo, assignedUsers, sentBy, complaintStatus, productName, complaintDescription, customerName ,tab = '3' }) =>
  api.postJson(`${QL_PRO}/sendAssignedMail`, {
    assignedUsers,
    assigned_users: assignedUsers,
    sentBy,
    sts: complaintStatus,
    tab,
    prod_name: productName,
    comp_desc: complaintDescription,
    cust_nm: customerName,
    ncp: ncpNo,
  });

  
/** Types stored in the detail table: the D4 fishbone row and the root-cause (RC) rows built from it. */
const FISHBONE_TYPE = 'RCN';
const ROOT_CAUSE_TYPE = 'RC';

/** D4: the saved fishbone row (null when nothing was saved yet) and the root-cause rows (legacy getDetailTable). */
export const getFishboneData = async (ncpNo, signal) => {
  const rows = asList(await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal }));
  return {
    record: rows.filter((row) => row.s_type === FISHBONE_TYPE).at(-1) ?? null, // like the legacy page, the last row wins
    rootCauses: rows.filter((row) => row.s_type === ROOT_CAUSE_TYPE),
  };
};

/** D4: saves the fishbone grid. saveRootCause answers { msg: 'success' } when it worked (legacy saveRootCause). */
export const saveFishbone = async (payload) => {
  const response = await api.postJson(`${QL_PRO}/saveRootCause`, payload);
  if (response?.msg !== 'success') {
    // The backend explains a refused change in `message` (e.g. a cause that is already used by the why-why analysis).
    throw Object.assign(new Error('Request was not successful'), { userMessage: response?.message });
  }
  return response;
};

/** D4: the "Validation of Cause" texts of the extra causes, as rows of { s_filed, s_value } (legacy get_validation_remark). */
export const getValidationRemarks = async (ncpNo, signal) => asList(await api.postForm(`${QL_PRO}/get_validation_remark`, { ncp: ncpNo }, { signal }));

/** D4 cause library: the root-cause (RC) rows of a notification plus its defect type (legacy get_5_last_cause_libarary). */
export const getCauseLibrary = async (ncpNo, signal) => {
  const rows = asList(await api.postForm(`${QL_PRO}/get_5_last_cause_libarary`, { s_ncp_no: ncpNo }, { signal }));
  return {
    defectType: rows.find((row) => row.s_defect_typ)?.s_defect_typ ?? '',
    causes: rows.filter((row) => row.s_type === ROOT_CAUSE_TYPE),
  };
};

/** The legacy cause-library endpoints answer { success, message }; anything but success: true means the change was not saved. */
const assertFlagSuccess = (response) => {
  if (response?.success !== true) throw Object.assign(new Error('Request was not successful'), { userMessage: response?.message });
  return response;
};

/** D4 cause library: saves the validation text and status of one cause (legacy update_cause_validation). */
export const saveCauseValidation = async (payload) => assertFlagSuccess(await api.postJson(`${QL_PRO}/update_cause_validation`, payload));

/** D4 cause library: whether the library is printed in the report (legacy update_cause_lib_show_report). */
export const setCauseLibraryInReport = async (ncpNo, isShown) =>
  assertFlagSuccess(await api.postJson(`${QL_PRO}/update_cause_lib_show_report`, { ncp_ref: ncpNo, n_show_in_report: isShown ? 1 : 0 }));

/** Legacy types stored for the Systematic Failure Assessment: the two answers, and one row per "why". */
export const SFA_TYPE = 'SFA';
export const SFA_WHY_TYPE = 'SFA_WHY';

/** SFA: the saved answers (the last SFA row wins, like the legacy page) and the saved why rows of a notification. */
export const getSfaData = async (ncpNo, signal) => {
  const rows = asList(await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal }));
  return {
    assessment: rows.filter((row) => row.s_type === SFA_TYPE).at(-1) ?? null,
    whys: rows.filter((row) => row.s_type === SFA_WHY_TYPE),
  };
};

/** SFA: saves both answers and the context derived from them (legacy saveSystematicFailureAssessment). */
export const saveSfaAssessment = async ({ ncpNo, q1, q2, context }) =>
  assertFlagSuccess(await api.postJson(`${QL_PRO}/saveSystematicFailureAssessment`, { ncp_ref: ncpNo, q1_standard_exists: q1, q2_standard_followed: q2, sfa_context: context }));

/** SFA: adds one why, or updates it when detailId is given (legacy saveSfaWhy). `sequence` is the number of the level ("Why 3" -> 3). */
export const saveSfaWhy = async ({ ncpNo, detailId, level, sequence, description, context }) =>
  assertFlagSuccess(await api.postJson(`${QL_PRO}/saveSfaWhy`, { ncp_ref: ncpNo, pk_id: detailId ?? '', why_level: level, why_desc: description, context, seq_no: sequence }));

/** SFA: removes one why (legacy deleteSfaWhy). */
export const removeSfaWhy = async (detailId) => assertFlagSuccess(await api.postJson(`${QL_PRO}/deleteSfaWhy`, { pk_id: detailId }));

/** SFA: removes every why of a notification (legacy deleteAllSfaWhys). */
export const removeAllSfaWhys = async (ncpNo) => assertFlagSuccess(await api.postJson(`${QL_PRO}/deleteAllSfaWhys`, { ncp_ref: ncpNo }));


/** RCA: the root-cause rows with their why-why analysis (legacy getDetailTable, only the RC rows). */
export const getWhyAnalysisRows = async (ncpNo, signal) =>
  asList(await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal })).filter((row) => row.s_type === ROOT_CAUSE_TYPE);

/** RCA: saves one why (new or edited). `why` is the stored level, see toStoredLevel (legacy updateRawTable). */
export const saveWhyAnalysis = ({ ncpNo, detailId, why, description }) =>
  api.postJson(`${QL_PRO}/updateRawTable`, { why, desc: description, upDateId: detailId, id: ncpNo, s_tym: today() });

/** RCA: clears one why of a root-cause row (legacy deleteWhyRow). */
export const removeWhyAnalysis = ({ ncpNo, detailId, why }) => api.postJson(`${QL_PRO}/deleteWhyRow`, { why, upDateId: detailId, id: ncpNo });

/** Type stored for D5 corrective actions in the detail table. */
export const CORRECTIVE_ACTION_TYPE = 'CAL';

/** D5: root causes with their whys, the SFA whys and the saved corrective actions of a notification (legacy getDetailTable). */
export const getCorrectiveActionData = async (ncpNo, signal) => {
  const rows = asList(await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal }));
  return {
    rootCauseRows: rows.filter((row) => row.s_type === ROOT_CAUSE_TYPE),
    sfaWhyRows: rows.filter((row) => row.s_type === SFA_WHY_TYPE),
    actions: rows.filter((row) => row.s_type === CORRECTIVE_ACTION_TYPE),
  };
};

/**
 * D5: saves one corrective action, or updates it when detailId is given (legacy AddCAAction_typeSeq -> addActionCA_qp).
 * kind is 'Occurrence' or 'Non-Detection'; the backend reads the matching group of fields (col* or cal_o_*) and
 * `sequence` is the root-cause section (or SFA_AUTO). `reference` is the last why the action answers.
 */
export const saveCorrectiveAction = ({ ncpNo, detailId, kind, sequence, reference, what, remarks, who, when, department, isAssignedToMe }) => {
  const isOccurrence = kind === 'Occurrence';
  const fields = (values) => ({ 1: values.what, 2: values.remarks, 3: values.who, 4: values.when });
  const filled = fields({ what, remarks, who, when });
  const empty = fields({ what: '', remarks: '', who: '', when: '' });
  const group = isOccurrence ? filled : empty;
  const otherGroup = isOccurrence ? empty : filled;
  return api.postJson(`${QL_PRO}/addActionCA_qp`, {
    col1: group[1], col2: group[2], col3: group[3], col4: group[4],
    col5: isOccurrence ? undefined : '', col6: isOccurrence ? undefined : '',
    cal_o_1: otherGroup[1], cal_o_2: otherGroup[2], cal_o_3: otherGroup[3], cal_o_4: otherGroup[4],
    cal_o_5: isOccurrence ? '' : undefined, cal_o_6: isOccurrence ? '' : undefined,
    s_action_type: kind,
    typeSeq: sequence,
    s_ncp_no: ncpNo,
    s_type: CORRECTIVE_ACTION_TYPE,
    idd: detailId ?? '',
    refid: reference,
    sts: kind,
    dept_col: department,
    is_assigned_user: isAssignedToMe ? '1' : '0',
  });
};

/** D5: removes one corrective action (legacy DeleteRow -> deleteRawTable). */
export const removeCorrectiveAction = (detailId) => api.postJson(`${QL_PRO}/deleteRawTable`, { id: detailId });
/** Type stored for D6 monitoring records in the detail table. */
export const MONITORING_TYPE = 'MEOC';

/** D6: saved monitoring records plus the D5 actions they can be added for (legacy getDetailTable + getCalData). */
export const getMonitoringData = async (ncpNo, signal) => {
  const [details, actions] = await Promise.all([
    api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal }),
    api.postJson(`${QL_PRO}/getCalData`, { id: ncpNo, type: CORRECTIVE_ACTION_TYPE }, { signal }),
  ]);
  return { records: asList(details).filter((row) => row.s_type === MONITORING_TYPE), actions: asList(actions) };
};

/**
 * D6: saves one monitoring record, or updates it when detailId is given (legacy AddCAAction -> addActionCA_qp, type MEOC).
 * The backend maps col6 to the status and rdsid to the id of the D5 action (s_col_7); on an update rdsid is the record's own id.
 */
export const saveMonitoringRecord = ({ ncpNo, detailId, action, actionId, targetDate, implementedOn, result, reviewDate, status }) =>
  api.postJson(`${QL_PRO}/addActionCA_qp`, {
    col1: action,
    s_reviw_detail: '',
    col2: targetDate,
    col3: implementedOn,
    col4: result,
    col5: reviewDate,
    col6: status,
    s_ncp_no: ncpNo,
    s_type: MONITORING_TYPE,
    idd: detailId ?? '',
    rdsid: detailId ?? actionId,
    SELCT_1: '',
    dept_col: '',
  });

  /** Type stored for D7 prevention actions in the detail table. */
export const PREVENTION_TYPE = 'PRE';

/** D7: saved prevention actions of a notification (legacy getDetailTable, only the PRE rows). */
export const getPreventionActions = async (ncpNo, signal) => {
  const rows = await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal });
  return asList(rows).filter((row) => row.s_type === PREVENTION_TYPE);
};

/**
 * D7: saves one prevention action; the backend updates it when detailId is given and inserts it otherwise
 * (legacy AddCAAction -> addActionCA_qp, type PRE). col2..col5 are What, Who, When and Remarks.
 */
export const savePreventionAction = ({ ncpNo, detailId, what, who, when, remarks, department }) =>
  api.postJson(`${QL_PRO}/addActionCA_qp`, {
    col1: '',
    s_reviw_detail: '',
    col2: what,
    col3: who,
    col4: when,
    col5: remarks,
    col6: '',
    s_ncp_no: ncpNo,
    s_type: PREVENTION_TYPE,
    idd: detailId ?? '',
    SELCT_1: '',
    dept_col: department,
  });

/** D7 attachments (images / documents) of a notification, stored in tbl_qlt_upload as 'D7_tab'. */
export const getPreventionFiles = async (ncpNo, signal) => asList(await api.postForm(`${QL_PRO}/get_D7_filedata`, { id: ncpNo }, { signal }));

/** Uploads ONE file (the backend duplicates earlier files when several come in one request). Text fields go before the file. */
export const uploadPreventionFile = ({ ncpNo, file, description }) => {
  const body = new FormData();
  body.append('ncp_no', ncpNo);
  body.append('d7_description', description ?? '');
  body.append('d7_file', file);
  return api.upload('/quality_D7_File_upload', body);
};

export const removePreventionFile = (fileId) => api.postForm(`${QL_PRO}/delete_D7_file`, { id: fileId });

/** Address of an uploaded file (the legacy page used s_file_path + "/" + s_new_name). */
export const preventionFileUrl = (row) => buildUrl(`${row.s_file_path}/${row.s_new_name}`);

/** Type stored for the review of documents / systems (D7B) in the detail table. */
export const REVIEW_TYPE = 'RDS';

/** Saved review rows of a notification (legacy getDetailTable, only the RDS rows). */
export const getReviewRecords = async (ncpNo, signal) => {
  const rows = await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal });
  return asList(rows).filter((row) => row.s_type === REVIEW_TYPE);
};

/**
 * Saves one review row, or updates it when detailId is given (legacy AddCAAction -> addActionCA_qp, type RDS).
 * For RDS the backend inserts unless BOTH idd and rdsid are filled, so a new row must not send idd at all
 * (an empty string would turn every edit into an insert).
 */
export const saveReviewRecord = ({ ncpNo, detailId, plan, details, responsible, planDate, actualDate, status }) =>
  api.postJson(`${QL_PRO}/addActionCA_qp`, {
    col1: plan,
    s_reviw_detail: details,
    col2: responsible,
    col3: planDate,
    col4: actualDate,
    col5: status,
    col6: '',
    s_ncp_no: ncpNo,
    s_type: REVIEW_TYPE,
    ...(detailId ? { idd: detailId, rdsid: detailId } : { rdsid: '' }),
    SELCT_1: '',
    dept_col: '',
  });

/** Tells the D1 team that the report is ready for closure (legacy triggerClosureMail). The backend sends it only once. */
export const sendClosureMail = (ncpNo) => api.postForm(`${QL_PRO}/send_closure_mail`, { ncp_ref: ncpNo });

/** Type stored for the progress summary rows of the closure page (legacy PCSO). */
export const PROGRESS_TYPE = 'PCSO';

/**
 * Closure: the notification and the dates of its steps. getByIDQlNoti returns two result sets: the notification
 * and one row with the step dates (ca_col_2, rc_col_14, cal_col_4, rds_col_4 / pre_col_4, d6_col_3_impli_date).
 */
export const getClosureData = async (ncpNo, signal) => {
  const response = asList(await api.postJson(`${QL_PRO}/getByIDQlNoti`, { id: ncpNo }, { signal }));
  return { record: asList(response[0])[0] ?? null, stages: asList(response[1])[0] ?? {} };
};

/** Saved progress summary rows of a notification (legacy getDetailTable, only the PCSO rows). */
export const getProgressRecords = async (ncpNo, signal) => {
  const rows = await api.postJson(`${QL_PRO}/getDetailTable`, { id: ncpNo }, { signal });
  return asList(rows).filter((row) => row.s_type === PROGRESS_TYPE);
};

/**
 * Saves the completion date of one stage (legacy AddCAAction -> addActionCA_qp, type PCSO). The backend finds the row by
 * the stage label (s_col_1) and updates it, or inserts it when there is none, so no row id is sent.
 */
export const saveProgressStage = ({ ncpNo, label, date }) =>
  api.postJson(`${QL_PRO}/addActionCA_qp`, {
    col1: label,
    s_reviw_detail: '',
    col2: '',
    col3: date,
    col4: '',
    col5: '',
    col6: '',
    s_ncp_no: ncpNo,
    s_type: PROGRESS_TYPE,
    SELCT_1: '',
    dept_col: '',
  });

  /** Quality Head and Unit Head lists added by users (legacy getQHUsers; rows have name, email, plant, role 'QH' | 'UH'). */
export const getApprovers = async (signal) => asList(await api.get(`${QL_PRO}/getQHUsers`, {}, { signal }));

/**
 * Approval state of a notification, both heads in one object (legacy getQHApprovalStatus + getUHApprovalStatus):
 * s_quality_head, s_quality_head_plant, n_quality_appr_status, s_qh_remarks, s_unit_head, s_unit_head_plant,
 * n_unit_appr_status, s_uh_remarks, s_created_by. Status codes: 0 not sent, 1 pending, 2 approved, 3 rejected.
 */
export const getApprovalStatus = async (ncpNo, signal) => {
  const [qualityHead, unitHead] = await Promise.all([
    api.postJson(`${QL_PRO}/getQHApprovalStatus`, { ncp_ref: ncpNo }, { signal }),
    api.postJson(`${QL_PRO}/getUHApprovalStatus`, { ncp_ref: ncpNo }, { signal }),
  ]);
  return { ...asList(unitHead)[0], ...asList(qualityHead)[0] };
};

/** Sends the report to a Quality Head ('QH') or Unit Head ('UH') for approval; the backend mails them (legacy sendQHApproval / sendUHApproval). */
export const sendForApproval = ({ role, ncpNo, approverId, plant, sentBy, status }) =>
  role === 'QH'
    ? api.postJson(`${QL_PRO}/sendQHApproval`, { ncp_ref: ncpNo, qh_id: approverId, qh_plant: plant, tab: '8', sts: status, sent_by: sentBy })
    : api.postJson(`${QL_PRO}/sendUHApproval`, { ncp_ref: ncpNo, uh_id: approverId, uh_plant: plant, tab: '8', sts: status, sent_by: sentBy });

/** The head's decision, 'Approved' or 'Rejected', with optional remarks (legacy updateQHStatus / updateUHStatus). */
export const decideApproval = ({ role, ncpNo, decision, remarks, userId }) =>
  role === 'QH'
    ? api.postJson(`${QL_PRO}/updateQHStatus`, { ncp_ref: ncpNo, status: decision, remarks, qh_id: userId, current_uid: userId })
    : api.postJson(`${QL_PRO}/updateUHStatus`, { ncp_ref: ncpNo, status: decision, remarks, uh_id: userId, current_uid: userId });

/** Adds a Quality Head or Unit Head to the list (legacy addQHUser). */
export const addApprover = ({ name, email, plant, role }) => api.postJson(`${QL_PRO}/addQHUser`, { name, email, plant, role });
/** How many D5 actions the notification has and how many different ones D6 monitors (legacy check_d6_completion). */
export const getD6Completion = async (ncpNo, signal) => {
  const rows = await api.postJson(`${QL_PRO}/check_d6_completion`, { ncp_ref: ncpNo }, { signal });
  const row = asList(rows)[0] ?? {};
  return { expected: Number(row.expectedCount) || 0, added: Number(row.addedDistinctCount ?? row.completedDistinctCount) || 0 };
};

/**
 * Completes the report (legacy getNotiFicationDet(0) -> insertQlNoti with status 0). The backend answers only after it has
 * built the PDF and sent the mails, so this call can take several seconds.
 */
export const completeReport = (data) => api.postJson(`${QL_PRO}/insertQlNoti`, buildCompletionPayload(data));