import React, { useCallback, useEffect, useRef, useState } from 'react';
import usePersistentState from '../../hooks/usePersistentState';
import { useAuth } from '../../../../../../context/AuthContext';
import { Button, DataTable, Panel } from '../../../../components/ui';
import { getComplaintReport } from '../../../../services/customer/complaintApi';
import useAsyncList from '../../hooks/useAsyncList';
import {
  BUSINESS_CENTER_FILTER_OPTIONS,
  EMPTY_REPORT_FILTERS,
  PROCESS_FILTER_OPTIONS,
} from '../../constants/reportConstants';
import { downloadCsv } from '../../utils/downloadCsv';
import { REPORT_COLUMNS } from './reportColumns';
import styles from '../CustomerQualityTabs.module.css';
import formStyles from '../complaints/ComplaintSearchForm.module.css';

const TEXT_FIELDS = [
  ['region', 'Region'],
  ['plant', 'Plant'],
  ['customerName', 'Cust Name'],
  ['productName', 'Product Name'],
  ['sapNotificationNo', 'SAP Not. no.'],
  ['invoiceNo', 'Invoice no'],
  ['complaintDueTo', 'Complaint due to'],
  ['customerRisk', 'Cust Risk Assesment'],
];

const TABLE_COLUMNS = REPORT_COLUMNS.map(({ key, label, sortable, text }) => ({
  key,
  label,
  sortable,
  render: text,
}));

/** Tab "Report" (legacy #report_main, filter_report). */
export default function ComplaintReportTab({ isActive }) {
  const { userId } = useAuth();
  const [filters, setFilters] = usePersistentState('quality.customer.report.filters', EMPTY_REPORT_FILTERS);
  const [meta, setMeta] = usePersistentState('quality.customer.report.meta', { searched: false });
  const [validationError, setValidationError] = useState('');

  const loader = useCallback(
    (args, signal) => getComplaintReport({ userId, filters: args }, signal),
    [userId]
  );

  const { rows, isLoading, error, hasLoaded, run } = useAsyncList(
    loader,
    'Could not load the report. Please try again.'
  );

  // After a refresh: if a report was searched before, run it again when this tab is opened (once).
  const initial = useRef({ filters, searched: meta.searched });
  const autoRan = useRef(false);

  useEffect(() => {
    if (isActive && userId && initial.current.searched && !autoRan.current) {
      autoRan.current = true;
      run(initial.current.filters);
    }
  }, [isActive, userId, run]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      setValidationError('Date From cannot be after Date To.');
      return;
    }
    setValidationError('');
    setMeta({ searched: true });
    run(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY_REPORT_FILTERS);
    setMeta({ searched: false });
    setValidationError('');
  };

  const handleExport = () =>
    downloadCsv(
      'customer_complaint_report.csv',
      REPORT_COLUMNS.map((c) => c.label),
      rows.map((row) => REPORT_COLUMNS.map((c) => c.text(row)))
    );

  const textField = ([name, label]) => (
    <label key={name} className={formStyles.field}>
      <span className={formStyles.label}>{label}</span>
      <input
        className={formStyles.input}
        name={name}
        value={filters[name] || ''}
        onChange={handleChange}
        placeholder={label}
      />
    </label>
  );

  const selectField = (name, label, options) => (
    <label className={formStyles.field}>
      <span className={formStyles.label}>{label}</span>
      <select
        className={formStyles.input}
        name={name}
        value={filters[name] || ''}
        onChange={handleChange}
      >
        <option value="">Select {label}</option>
        {options.map(({ value, label: text }) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <Panel title="Customer Complaint Report">
      <form className={formStyles.form} onSubmit={handleSubmit} noValidate>
        <div className={formStyles.fields}>
          {selectField('businessCenter', 'Business Center', BUSINESS_CENTER_FILTER_OPTIONS)}
          {selectField('processType', 'Process Name', PROCESS_FILTER_OPTIONS)}
          {TEXT_FIELDS.map(textField)}
          <label className={formStyles.field}>
            <span className={formStyles.label}>Date From</span>
            <input
              className={formStyles.input}
              type="date"
              name="fromDate"
              value={filters.fromDate || ''}
              onChange={handleChange}
            />
          </label>
          <label className={formStyles.field}>
            <span className={formStyles.label}>Date To</span>
            <input
              className={formStyles.input}
              type="date"
              name="toDate"
              value={filters.toDate || ''}
              onChange={handleChange}
            />
          </label>
        </div>

        {validationError && (
          <p className={formStyles.error} role="alert">
            {validationError}
          </p>
        )}

        <div className={formStyles.actions}>
          <Button type="submit" variant="success" loading={isLoading}>
            Submit
          </Button>
          <Button type="button" variant="secondary" onClick={handleReset} disabled={isLoading}>
            Reset
          </Button>
          <Button type="button" variant="outline" onClick={handleExport} disabled={rows.length === 0}>
            Export CSV
          </Button>
        </div>
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {hasLoaded && (
        <div className={styles.scroll}>
          <DataTable
            columns={TABLE_COLUMNS}
            data={rows}
            rowKey={(row) => row.ncp_no ?? row.s_ncp_no}
            loading={isLoading}
            pageSize={10}
            searchPlaceholder="Filter report..."
            emptyText="No records found for the selected filters."
          />
        </div>
      )}
    </Panel>
  );
}
