/** A "month key" counts months since year 0, so months can be compared and shifted with plain numbers. */
export const toMonthKey = (year, month) => year * 12 + month; // month is 0-based
export const fromMonthKey = (key) => ({ year: Math.floor(key / 12), month: key % 12 });
export const clampMonthKey = (key, minKey, maxKey) => Math.min(Math.max(key, minKey), maxKey);

/** Month key of an ISO date (yyyy-mm-dd); returns fallback when the date is empty. */
export const isoToMonthKey = (iso, fallback) => (iso ? toMonthKey(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1) : fallback);

/** Years for the year dropdown, newest first. The viewed year is always part of the list. */
export const buildYearList = (minYear, maxYear, viewYear) => {
  const first = Math.min(minYear, viewYear);
  const last = Math.max(maxYear, viewYear);
  return Array.from({ length: last - first + 1 }, (_, index) => last - index);
};