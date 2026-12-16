import { toDateInput } from './containment';
import { toLegacyDate } from './dateUtils';

const text = (value) => String(value ?? '').trim();

export const EMPTY_PREVENTION_FORM = Object.freeze({ what: '', who: '', department: '', when: '', remarks: '' });

/** Form values of a saved D7 row (What s_col_2, Who s_col_3, When s_col_4, Remarks s_col_5, Department s_col_9). */
export const toPreventionForm = (row) => ({
  what: row.s_col_2 ?? '',
  who: row.s_col_3 ?? '',
  department: row.s_col_9 ?? '',
  when: toDateInput(row.s_col_4),
  remarks: row.s_col_5 ?? '',
});

/** What, Who, When and Remarks are mandatory (legacy rule); Department is not. */
export const validatePrevention = ({ what, who, when, remarks }) => ({
  what: text(what) ? '' : 'Required',
  who: who ? '' : 'Required',
  when: when ? '' : 'Required',
  remarks: text(remarks) ? '' : 'Required',
});

export const formatPreventionDate = (value) => toLegacyDate(toDateInput(value));

export const isImageFile = (name) => /\.(png|jpe?g|gif|webp)$/i.test(String(name ?? ''));