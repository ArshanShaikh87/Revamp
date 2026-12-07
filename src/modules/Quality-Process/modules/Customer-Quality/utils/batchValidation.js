import { EXTRA_BATCH_REQUIRED_FIELDS, SAFE_TEXT_PATTERN } from '../constants/batchConstants';

/** Returns an error message for an invalid operator / inspector entry, or '' when it is valid. */
export const validateExtraBatch = (form) => {
  const missingField = EXTRA_BATCH_REQUIRED_FIELDS.find(({ name }) => !form[name].trim());
  if (missingField) return `Please enter ${missingField.label}.`;

  const hasUnsafeText = Object.values(form).some((value) => !SAFE_TEXT_PATTERN.test(value));
  if (hasUnsafeText) return 'Text cannot contain quotes, backslash or semicolon.';

  return '';
};