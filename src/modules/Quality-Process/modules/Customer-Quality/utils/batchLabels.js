import { OPERATION_OPTIONS } from '../constants/batchConstants';

const NO_VALUE = '--';

/** "9" -> "Lamination". Unknown values are shown as they are. */
export const getOperationLabel = (operationValue) =>
  OPERATION_OPTIONS.find(({ value }) => value === String(operationValue))?.label ?? (operationValue || NO_VALUE);

/** Empty values (null, '') are shown as "--" in the batch tables. */
export const showOrDash = (value) => (value === null || value === undefined || value === '' ? NO_VALUE : value);