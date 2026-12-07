import api from '../apiClient';

const QL_PRO = '/qlPro';
const SAVED_MESSAGE = 'Record added successfully.';

const asList = (response) => (Array.isArray(response) ? response : []);

/** Extra (operator / inspector) rows have an operation name, rows coming from SAP do not. */
const isExtraBatch = (row) => row.s_operation_name !== null && row.s_operation_name !== undefined;

/** All SAP batches of a delivery with their checked flag (legacy display() -> batchwise_detail). */
export const getDeliveryBatches = async (deliveryNo, signal) =>
  asList(await api.postForm(`${QL_PRO}/batchwise_detail`, { id: deliveryNo }, { signal }));

/** Operator / inspector entries of a delivery (legacy getBatchByDeli_noChk, extra rows only). */
export const getExtraBatches = async (deliveryNo, signal) =>
  asList(await api.get(`${QL_PRO}/getBatchByDeli_noChk`, { id: deliveryNo }, { signal })).filter(isExtraBatch);

/**
 * Saves which batches belong to the complaint (legacy update_appr_noti_checked).
 * selection: [{ n_id, n_ckek_batch: true | false }]. Returns the message to show to the user.
 */
export const saveBatchSelection = async (selection) => {
  const result = await api.postForm(`${QL_PRO}/update_appr_noti_checked`, { arr: selection, len: selection.length });
  return typeof result?.data === 'string' ? result.data : SAVED_MESSAGE;
};

/** Adds an operator / inspector entry (legacy savExtraBatchData). The backend calls the batch number "id". */
export const addExtraBatch = ({ deliveryNo, operationName, batchNo, machineName, operatorName, inspectorName, shift, date }) =>
  api.postJson(`${QL_PRO}/InsertExtraBatch`, {
    operation_name: operationName,
    id: batchNo,
    machine_name: machineName,
    operator_name: operatorName,
    inspectr_name: inspectorName,
    shft: shift,
    s_date: date,
    delivery_no: deliveryNo,
  });

/** Removes an operator / inspector entry (legacy DelExtraBatchData). */
export const deleteExtraBatch = (batchId) => api.postForm(`${QL_PRO}/DeleteExtraBatchData`, { batch_id: batchId });