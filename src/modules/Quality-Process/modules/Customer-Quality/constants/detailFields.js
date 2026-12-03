/** Rows of the "View" modal (legacy open_modal -> /qlPro/noti_data). [label, row => value] */
export const NOTIFICATION_DETAIL_FIELDS = [
  ['Plant', (r) => r.s_loc_no],
  ['Region', (r) => r.s_region],
  ['Complaint description', (r) => `${r.s_damage_code ?? ''} : ${r.s_damage_code_desc ?? ''}`],
  ['SAP Notification number', (r) => r.s_ncp_no],
  ['Material Code / Product #', (r) => r.s_compl_on_mat_code],
  ['Product Name', (r) => r.s_compl_on_mat_desc],
  ['Notification Creation Date / complaint received', (r) => r.d_cmplt_rcv_date],
  ['Delivery No', (r) => r.s_delivery_no],
  ['Customer Name', (r) => r.s_cust_name],
  ['Customer category', (r) => r.s_application_ctgry],
  ['Cap type', (r) => r.S_Cap_Type],
  ['Diameter', (r) => r.s_diameter],
  ['Laminate Structure', (r) => r.s_laminate_stuct],
  ['Mfg. Process Name', (r) => r.S_Process_type],
  ['Application Category / Business Center', (r) => r.s_application_ctgry],
];