import React, { useState } from 'react';
import { Button } from '../../../../components/ui';
import { DEFAULT_SEARCH_FILTERS, SEARCH_STATUS_OPTIONS } from '../../constants/customerQualityConstants';
import { validateSearchFilters } from '../../utils/searchValidation';
import styles from './ComplaintSearchForm.module.css';

/**
 * Filters of the "Search and Start 8D" tab.
 * createdByOptions: list of names, or null when the user may not use that filter.
 * showAdminCheck: "Check for Admin" checkbox, only for 8D admins.
 */
export default function ComplaintSearchForm({ initialFilters = DEFAULT_SEARCH_FILTERS, onSearch, isLoading, createdByOptions, plantOptions = [], showAdminCheck = false }) {
  const [filters, setFilters] = useState(initialFilters);
  const [validationError, setValidationError] = useState('');

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFilters((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const error = validateSearchFilters(filters);
    setValidationError(error);
    if (!error) onSearch(filters);
  };

  const handleReset = () => {
    setFilters(DEFAULT_SEARCH_FILTERS);
    setValidationError('');
    onSearch(DEFAULT_SEARCH_FILTERS);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fields}>
        <label className={styles.field}>
          <span className={styles.label}>Plant</span>
          <select className={styles.input} name="plant" value={filters.plant} onChange={handleChange}>
            <option value="">All</option>
            {plantOptions.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Customer Name</span>
          <input className={styles.input} name="customerName" value={filters.customerName} onChange={handleChange} placeholder="Enter Customer Name" maxLength={60} />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Notification No</span>
          <input className={styles.input} name="ncpNumber" value={filters.ncpNumber} onChange={handleChange} placeholder="Enter NCP number" maxLength={30} />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Status</span>
          <select className={styles.input} name="status" value={filters.status} onChange={handleChange}>
            {SEARCH_STATUS_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span className={styles.label}>From Date</span>
          <input className={styles.input} type="date" name="fromDate" value={filters.fromDate} onChange={handleChange} />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>To Date</span>
          <input className={styles.input} type="date" name="toDate" value={filters.toDate} onChange={handleChange} />
        </label>

        {createdByOptions && (
          <label className={styles.field}>
            <span className={styles.label}>Created By</span>
            <select className={styles.input} name="createdBy" value={filters.createdBy} onChange={handleChange}>
              <option value="">All</option>
              {createdByOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
        )}

        {showAdminCheck && (
          <label className={`${styles.field} ${styles.check}`}>
            <input type="checkbox" name="adminCheck" checked={filters.adminCheck} onChange={handleChange} />
            Check for Admin
          </label>
        )}
      </div>

      {validationError && <p className={styles.error} role="alert">{validationError}</p>}

      <div className={styles.actions}>
        <Button type="submit" variant="success" loading={isLoading}>Search</Button>
        <Button variant="secondary" onClick={handleReset} disabled={isLoading}>Reset</Button>
      </div>
    </form>
  );
}