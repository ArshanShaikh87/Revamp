const normalise = (text) => String(text ?? '').trim().toLowerCase();

/** True when both ids are the same user (e-mail ids are not case sensitive); empty ids never match. */
export const isSameUser = (first, second) => normalise(first) !== '' && normalise(first) === normalise(second);

/** The backend keeps D3 dates as YYYY-MM-DD text; anything else shows as an empty date. */
export const toDateInput = (value) => (/^\d{4}-\d{2}-\d{2}/.test(String(value ?? '')) ? String(value).slice(0, 10) : '');

/** Form values of one D3 row from its saved record (or empty values for a row that was never saved). */
export const toRowForm = (saved) => ({
  when: toDateInput(saved?.s_col_2),
  who: saved?.s_col_3 ?? '',
  department: saved?.s_col_9 ?? '',
  remarks: saved?.s_col_4 ?? '',
});

/** True when the form differs from what is saved. */
export const isRowChanged = (form, saved) => {
  const savedForm = toRowForm(saved);
  return Object.keys(savedForm).some((field) => (form[field] ?? '') !== savedForm[field]);
};

/** When and Who are mandatory, Remarks are optional (legacy rule). Returns an error text per field. */
export const validateRow = ({ when, who }) => ({
  when: when ? '' : 'Required',
  who: who ? '' : 'Required',
});

export const hasErrors = (errors) => Object.values(errors).some(Boolean);

/** Unique users the saved rows are assigned to. */
export const getAssignedUsers = (savedActions) => [...new Set(savedActions.map((saved) => String(saved.s_col_3 ?? '').trim()).filter(Boolean))];