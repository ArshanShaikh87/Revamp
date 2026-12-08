import React, { useState } from 'react';
import { Button, SelectField, DateField } from '../../../../components/ui';
import { DEFAULT_SEARCH_FILTERS, SEARCH_STATUS_OPTIONS } from '../../constants/customerQualityConstants';
import { validateSearchFilters } from '../../utils/searchValidation';
import styles from './ComplaintSearchForm.module.css';

/**
 * Filters of the "Search and Start 8D" tab.
 * createdByOptions: list of names, or null when the user may not use that filter.
 * showAdminCheck: "Check for Admin" checkbox, only for 8D admins.
 */
export default function ComplaintSearchForm({
  initialFilters = DEFAULT_SEARCH_FILTERS,
  onSearch,
  isLoading,
  createdByOptions,
  plantOptions = [],
  showAdminCheck = false
}) {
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
        <SelectField
          label="Plant"
          name="plant"
          value={filters.plant}
          onChange={handleChange}
          placeholder="All"
          options={plantOptions}
        />

        <label className={styles.field}>
          <span className={styles.label}>Customer Name</span>
          <input
            className={styles.input}
            name="customerName"
            value={filters.customerName}
            onChange={handleChange}
            placeholder="Enter Customer Name"
            maxLength={60}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Notification No</span>
          <input
            className={styles.input}
            name="ncpNumber"
            value={filters.ncpNumber}
            onChange={handleChange}
            placeholder="Enter NCP number"
            maxLength={30}
          />
        </label>

        <SelectField
          label="Status"
          name="status"
          value={filters.status}
          onChange={handleChange}
          options={SEARCH_STATUS_OPTIONS}
        />

        <DateField
          label="From Date"
          name="fromDate"
          value={filters.fromDate}
          onChange={handleChange}
        />

        <DateField
          label="To Date"
          name="toDate"
          value={filters.toDate}
          onChange={handleChange}
        />

        {createdByOptions && (
          <SelectField
            label="Created By"
            name="createdBy"
            value={filters.createdBy}
            onChange={handleChange}
            placeholder="All"
            options={createdByOptions}
          />
        )}

        {showAdminCheck && (
          <label className={`${styles.field} ${styles.check}`}>
            <input
              type="checkbox"
              name="adminCheck"
              checked={filters.adminCheck}
              onChange={handleChange}
            />
            Check for Admin
          </label>
        )}
      </div>

      {validationError && <p className={styles.error} role="alert">{validationError}</p>}

      <div className={styles.actions}>
        <Button type="submit" variant="success" loading={isLoading}>Search</Button>
        <Button type="button" variant="secondary" onClick={handleReset} disabled={isLoading}>Reset</Button>
      </div>
    </form>
  );
}
