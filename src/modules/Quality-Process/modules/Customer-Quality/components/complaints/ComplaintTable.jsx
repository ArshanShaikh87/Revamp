import React from 'react';
import { DataTable, StatusBadge } from '../../../../components/ui';
import { EMPTY_DEFECT_TEXT_MARKER } from '../../constants/customerQualityConstants';
import { getComplaintStatus } from '../../utils/complaintStatus';

const renderDefectText = (complaint) =>
  complaint.s_defect_text === EMPTY_DEFECT_TEXT_MARKER || !complaint.s_defect_text ? '--' : complaint.s_defect_text;

const renderStatus = (complaint) => {
  const { label, tone } = getComplaintStatus(complaint);
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
};

const COLUMNS = [
  { key: 's_ncp_no', label: 'Notification No', sortable: true },
  { key: 's_sap_created_by', label: 'Created By', sortable: true },
  { key: 'Plant_name', label: 'Plant Name', sortable: true },
  { key: 's_month', label: 'Month' },
  { key: 's_year', label: 'Year' },
  { key: 's_compl_on_mat_desc', label: 'Material Description' },
  { key: 's_cust_name', label: 'Customer Name', sortable: true },
  { key: 's_defect_text', label: 'Defect Text', render: renderDefectText },
  { key: 'd_cmplt_rcv_date', label: 'Complaint Received Date' },
  { key: 'n_status', label: 'Status', render: renderStatus },
];

const PAGE_SIZE = 10;

export default function ComplaintTable({ complaints, isLoading }) {
  return (
    <DataTable
      columns={COLUMNS}
      data={complaints}
      rowKey="s_ncp_no"
      loading={isLoading}
      pageSize={PAGE_SIZE}
      searchPlaceholder="Filter results..."
      emptyText="No complaints found for the selected filters."
    />
  );
}