import { toDateInput } from './containment';
import { toLegacyDate } from './dateUtils';

const text = (value) => String(value ?? '').trim();

export const REVIEW_PLANS = Object.freeze(['SRD', 'STP', 'SPP', 'SOP', 'HMP Procedure', 'SAP Process Controls', 'Others']);

export const EMPTY_REVIEW_FORM = Object.freeze({ plan: '', details: '', responsible: '', planDate: '', actualDate: '', status: '' });

/** Form values of a saved row (Plan s_col_1, Details s_reviw_detail, Responsible s_col_2, dates s_col_3 / s_col_4, Status s_col_5). */
export const toReviewForm = (row) => ({
  plan: row.s_col_1 ?? '',
  details: row.s_reviw_detail ?? '',
  responsible: row.s_col_2 ?? '',
  planDate: toDateInput(row.s_col_3),
  actualDate: toDateInput(row.s_col_4),
  status: row.s_col_5 ?? '',
});

/** Everything except the review details is mandatory (legacy rule). */
export const validateReview = ({ plan, responsible, planDate, actualDate, status }) => ({
  plan: plan ? '' : 'Required',
  responsible: responsible ? '' : 'Required',
  planDate: planDate ? '' : 'Required',
  actualDate: actualDate ? '' : 'Required',
  status: text(status) ? '' : 'Required',
});

export const formatReviewDate = (value) => toLegacyDate(toDateInput(value));