const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const LAST_FISCAL_MONTH_INDEX = 2; // Fiscal year runs April to March; getMonth() of March is 2.

/** Converts "2026-11-30" (date input) to "30-11-2026" (format the backend expects). */
export const toLegacyDate = (isoDate) => {
  const parts = ISO_DATE_PATTERN.exec(isoDate ?? '');
  return parts ? `${parts[3]}-${parts[2]}-${parts[1]}` : '';
};

/** Returns the fiscal year label for a date, e.g. "2026-27" for November 2026. */
export const getFiscalYear = (today = new Date()) => {
  const startYear = today.getMonth() <= LAST_FISCAL_MONTH_INDEX ? today.getFullYear() - 1 : today.getFullYear();
  const endYearShort = String(startYear + 1).slice(-2);
  return `${startYear}-${endYearShort}`;
};
/** filter_report quirk: the backend compares empty dates with the literal "NaN-NaN-NaN". */
export const toReportDate = (isoDate) => toLegacyDate(isoDate) || 'NaN-NaN-NaN';

/**
 * Same rule as legacy getCurrentFiscalYear(): May-Dec -> this/next year, Jan-Apr -> last/this year.
 * (Differs from getFiscalYear above, which switches in April; kept as-is for parity.)
 */
export const getFiscalYearRange = (today = new Date()) => {
  const start = today.getMonth() > 3 ? today.getFullYear() : today.getFullYear() - 1;
  return { fromYear: String(start), toYear: String(start + 1) };
};