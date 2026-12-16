import { toDateInput } from './containment';
import { toLegacyDate } from './dateUtils';

export const MONITORING_STATUSES = Object.freeze(['Completed', 'Completed but not effective', 'Pending']);
export const PENDING_STATUS = 'Pending';

export const EMPTY_MONITORING_FORM = Object.freeze({ actionId: '', targetDate: '', implementedOn: '', result: '', reviewDate: '', status: MONITORING_STATUSES[0] });

/** Form values of a saved D6 record (s_col_7 is the id of the D5 action it monitors). */
export const toMonitoringForm = (row) => ({
  actionId: String(row.s_col_7 ?? ''),
  targetDate: toDateInput(row.s_col_2),
  implementedOn: toDateInput(row.s_col_3),
  result: row.s_col_4 ?? '',
  reviewDate: toDateInput(row.s_col_5),
  status: row.s_col_6 || MONITORING_STATUSES[0],
});

/** Only the action is mandatory (the legacy page has no other rule). */
export const validateMonitoring = ({ actionId }) => ({ actionId: actionId ? '' : 'Required' });

/** The D5 action when its assigned user has not added a remark yet (legacy: D6 must wait for it). */
export const findPendingAction = (actionId, actions) =>
  actions.find((action) => String(action.s_col_7) === String(actionId) && action.remark_status === PENDING_STATUS);

export const actionOptions = (actions) =>
  actions.map((action) => ({
    value: String(action.s_col_7),
    label: action.remark_status === PENDING_STATUS ? `${action.corrective_action} (remark pending)` : action.corrective_action,
  }));

export const formatMonitoringDate = (value) => toLegacyDate(toDateInput(value));