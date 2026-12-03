import React from 'react';
import { DataTable, StatusBadge } from '../../../../components/ui';
import { COMPLAINT_STATUS, EMPTY_DEFECT_TEXT_MARKER, SAP_DELETED_STATUS } from '../../constants/customerQualityConstants';
import { getComplaintStatus } from '../../utils/complaintStatus';
import styles from '../CustomerQualityTabs.module.css';

const PAGE_SIZE = 10;

const renderDefectText = (complaint) =>
  complaint.s_defect_text === EMPTY_DEFECT_TEXT_MARKER || !complaint.s_defect_text ? '--' : complaint.s_defect_text;

const renderStatus = (complaint) => {
  const { label, tone } = getComplaintStatus(complaint);
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
};

const isDeleted = (complaint) => complaint.s_sap_noti_status === SAP_DELETED_STATUS;
const isOpenForWork = (complaint) =>
  !isDeleted(complaint) && ![COMPLAINT_STATUS.COMPLETED, COMPLAINT_STATUS.COMPLETED_WITHOUT_8D].includes(Number(complaint.n_status));

/**
 * onOpen(row): notification number clicked. onSelect(row): radio picked (Next button).
 * onView(row): "View" opens the details modal.
 */
export default function ComplaintTable({ complaints, isLoading, selectedNcp, onSelect, onOpen, onView }) {
  const columns = [
    {
      key: 's_ncp_no',
      label: 'Notification No',
      sortable: true,
      render: (row) =>
        isDeleted(row) ? (
          <span className={styles.linkPlain}>{row.s_ncp_no}</span>
        ) : (
          <button type="button" className={styles.link} onClick={() => onOpen(row)}>{row.s_ncp_no}</button>
        ),
    },
    { key: 's_sap_created_by', label: 'Created By', sortable: true },
    { key: 'Plant_name', label: 'Plant Name', sortable: true },
    { key: 's_month', label: 'Month' },
    { key: 's_year', label: 'Year' },
    { key: 's_compl_on_mat_desc', label: 'Material Description' },
    { key: 's_cust_name', label: 'Customer Name', sortable: true },
    { key: 's_defect_text', label: 'Defect Text', render: renderDefectText },
    { key: 'd_cmplt_rcv_date', label: 'Complaint Received Date' },
    { key: 'n_status', label: 'Status', render: renderStatus },
    {
      key: 'select',
      label: 'Select Notification',
      render: (row) => (
        <span className={styles.selectCell}>
          {isOpenForWork(row) && (
            <input
              type="radio"
              name="selectedComplaint"
              aria-label={`Select ${row.s_ncp_no}`}
              checked={selectedNcp === row.s_ncp_no}
              onChange={() => onSelect(row)}
            />
          )}
          <button type="button" className={styles.link} onClick={() => onView(row)}>View</button>
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={complaints}
      rowKey="s_ncp_no"
      loading={isLoading}
      pageSize={PAGE_SIZE}
      searchPlaceholder="Filter results..."
      emptyText="No complaints found for the selected filters."
    />
  );
}