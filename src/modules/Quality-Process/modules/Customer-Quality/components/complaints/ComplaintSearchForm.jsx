import React, { useState } from 'react';
import { Button } from '../../../../components/ui';
import { DEFAULT_SEARCH_FILTERS, SEARCH_STATUS_OPTIONS } from '../../constants/customerQualityConstants';
import { validateSearchFilters } from '../../utils/searchValidation';
import styles from './ComplaintSearchForm.module.css';

/**
 * Filters of the "Search and Start 8D" tab.
 * createdByOptions: list of names, or null when the user may not use that filter.
 */
export default function ComplaintSearchForm({ onSearch, isLoading, createdByOptions }) {
  const [filters, setFilters] = useState(DEFAULT_SEARCH_FILTERS);
  const [validationError, setValidationError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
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
      </div>

      {validationError && <p className={styles.error} role="alert">{validationError}</p>}

      <div className={styles.actions}>
        <Button type="submit" variant="success" loading={isLoading}>Search</Button>
        <Button variant="secondary" onClick={handleReset} disabled={isLoading}>Reset</Button>
      </div>
    </form>
  );
}