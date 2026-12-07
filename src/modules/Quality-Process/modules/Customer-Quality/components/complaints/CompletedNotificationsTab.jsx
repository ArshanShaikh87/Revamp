import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../../../context/AuthContext';
import { Button, DataTable, Panel, StatusBadge, useToast } from '../../../../components/ui';
import { getCompletedComplaints, hasReportData } from '../../../../services/customer/complaintApi';
import useAsyncList from '../../hooks/useAsyncList';
import { COMPLAINT_STATUS, CUSTOMER_QUALITY_PATHS } from '../../constants/customerQualityConstants';
import { isPandGCustomer } from '../../utils/complaintNavigation';
import styles from '../CustomerQualityTabs.module.css';
import formStyles from './ComplaintSearchForm.module.css';
import usePersistentState from '../../hooks/usePersistentState';

const STATUS_LABELS = { [COMPLAINT_STATUS.COMPLETED]: 'Completed', [COMPLAINT_STATUS.COMPLETED_WITHOUT_8D]: 'Completed without 8D' };

/** Tab "Completed Notifications" (legacy #menu2). Reloads every time the tab is opened, like legacy. */
export default function CompletedNotificationsTab({ isActive }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { userId } = useAuth();
  const [dates, setDates] = usePersistentState('quality.customer.completed', { fromDate: '', toDate: '' });
  const [validationError, setValidationError] = useState('');
  const datesRef = useRef(dates);
  const updateDate = (name, value) => {
    datesRef.current = { ...datesRef.current, [name]: value };
    setDates(datesRef.current);
  };

  const loader = useCallback((args, signal) => getCompletedComplaints({ userId, ...args }, signal), [userId]);
  const { rows, isLoading, error, run } = useAsyncList(loader, 'Could not load completed notifications. Please try again.');

  useEffect(() => {
    if (isActive && userId) run(datesRef.current);
  }, [isActive, userId, run]);

  const handleSearch = (event) => {
    event.preventDefault();
    if (dates.fromDate && dates.toDate && dates.fromDate > dates.toDate) {
      setValidationError('From Date cannot be after To Date.');
      return;
    }
    setValidationError('');
    run(dates);
  };

  // Legacy get_appr_data(): P&G -> own page, otherwise report if 8D data exists, else upload page.
  const openComplaint = async (row) => {
    const status = Number(row.n_status);
    try {
      if (status === COMPLAINT_STATUS.COMPLETED && isPandGCustomer(row.s_cust_name)) {
        navigate(`${CUSTOMER_QUALITY_PATHS.form}/src?status=${status}&ncp=${encodeURIComponent(row.ncp)}`);
      } else if (await hasReportData(row.s_ncp_no)) {
        const base = status === COMPLAINT_STATUS.COMPLETED_WITHOUT_8D ? CUSTOMER_QUALITY_PATHS.reportWithout8D : CUSTOMER_QUALITY_PATHS.report;
        navigate(`${base}?status=${status}_${encodeURIComponent(row.ncp)}`);
      } else {
        navigate(`${CUSTOMER_QUALITY_PATHS.form}/upload?status=${status}&ncp=${encodeURIComponent(row.s_ncp_no)}`);
      }
    } catch {
      toast.error('Could not open the notification. Please try again.');
    }
  };

  const columns = [
    {
      key: 's_ncp_no',
      label: 'Notification No',
      sortable: true,
      render: (row) => <button type="button" className={styles.link} onClick={() => openComplaint(row)}>{row.s_ncp_no}</button>,
    },
    { key: 'Plant_name', label: 'Plant Name', sortable: true },
    { key: 's_month', label: 'Month' },
    { key: 's_year', label: 'Year' },
    { key: 's_compl_on_mat_desc', label: 'Material Description' },
    { key: 's_cust_name', label: 'Customer Name', sortable: true },
    { key: 's_damage_long_text', label: 'Defect Text' },
    { key: 'd_cmplt_rcv_date', label: 'Complaint Received Date' },
    { key: 's_closure_date', label: 'Complaint Closure Date' },
    { key: 's_dms_cmplt_no', label: 'DMS Complaint No' },
    { key: 'n_status', label: 'Status', render: (row) => <StatusBadge tone="success">{STATUS_LABELS[Number(row.n_status)] ?? '--'}</StatusBadge> },
  ];

  return (
    <Panel title="Completed Notifications">
      <form className={formStyles.form} onSubmit={handleSearch} noValidate>
        <div className={formStyles.fields}>
          <label className={formStyles.field}>
            <span className={formStyles.label}>From Date</span>
            <input className={formStyles.input} type="date" value={dates.fromDate} onChange={(e) => updateDate('fromDate', e.target.value)} />
          </label>
          <label className={formStyles.field}>
            <span className={formStyles.label}>To Date</span>
            <input className={formStyles.input} type="date" value={dates.toDate} onChange={(e) => updateDate('toDate', e.target.value)} />
          </label>
        </div>
        {validationError && <p className={formStyles.error} role="alert">{validationError}</p>}
        <div className={formStyles.actions}>
          <Button type="submit" variant="success" loading={isLoading}>Search</Button>
        </div>
      </form>

      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.scroll}>
        <DataTable columns={columns} data={rows} rowKey="s_ncp_no" loading={isLoading} pageSize={10} searchPlaceholder="Filter results..." emptyText="No Record is found." />
      </div>
    </Panel>
  );
}