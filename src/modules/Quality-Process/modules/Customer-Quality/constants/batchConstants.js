/** Operations of the "Name of Operator and Inspector" form (values and order copied from legacy appr_noti.html). */
const OPERATION_LABELS = [
  'Flexo Printing',
  'Letter Press Printing',
  'Digital Printing',
  'Top Seal',
  'Tubing',
  'Foiling',
  'Labeling',
  'Capping',
  'Lamination',
  'Blown film',
  'Warehouse',
  'Service',
  'Logistic',
  'Silk screen Printing',
];

export const OPERATION_OPTIONS = OPERATION_LABELS.map((label, index) => ({ value: String(index + 1), label }));

export const EMPTY_EXTRA_BATCH = Object.freeze({
  operationName: '',
  batchNo: '',
  machineName: '',
  operatorName: '',
  inspectorName: '',
  shift: '',
  date: '',
});

/** Fields that must be filled before an operator / inspector entry is saved. */
export const EXTRA_BATCH_REQUIRED_FIELDS = [
  { name: 'operationName', label: 'Operation Name' },
  { name: 'batchNo', label: 'Batch Number' },
  { name: 'operatorName', label: 'Operator name' },
  { name: 'inspectorName', label: 'Inspector name' },
];

/** Free text goes straight into SQL on the legacy backend, so quotes and similar characters are refused. */
export const SAFE_TEXT_PATTERN = /^[^'"`\\;]*$/;

export const BATCH_TEXT_MAX_LENGTH = 50;