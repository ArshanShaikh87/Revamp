import React, { useEffect } from 'react';
import { useAuth } from '../../../../../context/AuthContext';
import { PageHeader, Panel } from '../../../components/ui';
import ComplaintSearchForm from '../components/complaints/ComplaintSearchForm';
import ComplaintTable from '../components/complaints/ComplaintTable';
import useComplaintSearch from '../hooks/useComplaintSearch';
import useCreatedByOptions from '../hooks/useCreatedByOptions';
import { DEFAULT_SEARCH_FILTERS } from '../constants/customerQualityConstants';
import styles from './ComplaintStatusPage.module.css';

/** Entry page of Customer Quality (legacy: /customer_quality, tab "Search and Start 8D"). */
export default function ComplaintStatusPage() {
  const { userId } = useAuth();
  const { complaints, isLoading, errorMessage, search } = useComplaintSearch(userId);
  const createdByOptions = useCreatedByOptions(userId);

  // Legacy loaded the current fiscal year's complaints as soon as the page opened.
  useEffect(() => {
    search(DEFAULT_SEARCH_FILTERS);
  }, [search]);

  return (
    <div className="page-container">
      <PageHeader title="8D Customer Complaint Response" subtitle="Systematic approach towards complaint resolution" />

      <div className={styles.sections}>
        <Panel title="Search Notification">
          <ComplaintSearchForm onSearch={search} isLoading={isLoading} createdByOptions={createdByOptions} />
        </Panel>

        <Panel title="Notifications">
          {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}
          <ComplaintTable complaints={complaints} isLoading={isLoading} />
        </Panel>
      </div>
    </div>
  );
}