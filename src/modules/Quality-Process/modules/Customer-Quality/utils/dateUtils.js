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