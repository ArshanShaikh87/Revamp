import { NCP_NUMBER_PATTERN } from '../constants/customerQualityConstants';

/** Returns an error message for invalid search filters, or '' when they are valid. */
export const validateSearchFilters = ({ ncpNumber, fromDate, toDate }) => {
  if (!NCP_NUMBER_PATTERN.test(ncpNumber.trim())) {
    return 'Notification number can contain only letters, numbers, "-" and "_".';
  }
  // Date inputs give ISO strings (yyyy-mm-dd), so plain string comparison is correct.
  if (fromDate && toDate && fromDate > toDate) {
    return 'From Date cannot be after To Date.';
  }
  return '';
};