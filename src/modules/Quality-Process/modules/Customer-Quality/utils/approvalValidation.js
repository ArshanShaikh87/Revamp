/** Legacy fill_data_appr(): fields that must be filled before the approval can be saved. Order = order on the page. */
const REQUIRED = [
  ['compType', 'Please Select Complaint Type'], ['compDue', 'Please Select Complaint due to'],
  ['compNatu', 'Please Select Nature of complaint'], ['bussiCenter', 'Please Select Business Center'],
  ['defectCategory', 'Please Select Defect Category'], ['defectType', 'Please Select Defect Type'],
  ['defectClass', 'Please Select Defect Class'], ['processName', 'Please Select Process Name'],
  ['custRisk', 'Please Select Customer risk assesment'],
];

/** Observation boxes of the Preliminary Investigation tab; they only exist once their checkbox is ticked. */
const OBSERVATIONS = [
  { field: 'retainedText', isShown: (form) => form.keepRetained && form.retainedChecked, message: 'Please enter the observation of the retained samples' },
  { field: 'prodLogText', isShown: (form) => form.prodLogChecked, message: 'Please enter the production log book observation' },
];

/** Returns { fieldName: message } for every invalid field, in page order. Empty object = valid. */
export const validateApproval = (form) => {
  const errors = {};
  REQUIRED.forEach(([field, message]) => {
    if (!form[field]) errors[field] = message;
  });
  if (form.approve8d === '1') {
    OBSERVATIONS.forEach(({ field, isShown, message }) => {
      if (isShown(form) && !form[field].trim()) errors[field] = message;
    });
  }
  return errors;
};