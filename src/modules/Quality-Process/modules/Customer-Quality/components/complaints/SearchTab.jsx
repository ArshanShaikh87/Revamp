import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../../../context/AuthContext';
import { Button, Panel } from '../../../../components/ui';
import ComplaintSearchForm from './ComplaintSearchForm';
import ComplaintTable from './ComplaintTable';
import ComplaintDetailModal from './ComplaintDetailModal';
import StatusPieChart from './StatusPieChart';
import useComplaintSearch from '../../hooks/useComplaintSearch';
import useCreatedByOptions from '../../hooks/useCreatedByOptions';
import usePlantOptions from '../../hooks/usePlantOptions';
import { COMPLAINT_STATUS, DEFAULT_SEARCH_FILTERS, SAP_DELETED_STATUS } from '../../constants/customerQualityConstants';
import { getComplaintPath, getNextButtonLabel } from '../../utils/complaintNavigation';
import { isEightDAdmin } from '../../utils/sessionUser';
import styles from '../CustomerQualityTabs.module.css';
import usePersistentState from '../../hooks/usePersistentState';

const SLICES = [
  { status: COMPLAINT_STATUS.COMPLETED, label: 'Complete', tone: '--success' },
  { status: COMPLAINT_STATUS.COMPLETED_WITHOUT_8D, label: 'Complete Without 8D', tone: '--primary' },
  { status: COMPLAINT_STATUS.NOT_COMPLETED, label: 'Not Complete', tone: '--danger' },
  { status: COMPLAINT_STATUS.IN_PROGRESS, label: 'In Process', tone: '--warning' },
];

/** Tab "Search and Start 8D" (legacy #home). */
export default function SearchTab() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const { complaints, isLoading, errorMessage, search } = useComplaintSearch(userId);
  const createdByOptions = useCreatedByOptions(userId);
  const plantOptions = usePlantOptions();
  // Selection is tied to the result list it was made in, so a new search clears it (legacy hid the Next button).
  const [selection, setSelection] = useState({ list: null, ncp: null });
    const [viewNcp, setViewNcp] = useState(null);

  // Last searched filters stay saved, so coming back from a notification shows the same inputs and results.
  const [filters, setFilters] = usePersistentState('quality.customer.searchFilters', DEFAULT_SEARCH_FILTERS);
  const [initialFilters] = useState(filters);

  useEffect(() => {
    search(initialFilters);
  }, [search, initialFilters]);

  const handleSearch = (next) => {
    setFilters(next);
    search(next);
  };

  // SAP-deleted notifications are not counted in the chart (legacy behaviour).
  const slices = useMemo(
    () => SLICES.map(({ status, label, tone }) => ({
      label,
      tone,
      value: complaints.filter((c) => c.s_sap_noti_status !== SAP_DELETED_STATUS && Number(c.n_status) === status).length,
    })),
    [complaints]
  );

  const selected = selection.list === complaints ? complaints.find((c) => c.s_ncp_no === selection.ncp) : undefined;
  const open = (row) => navigate(getComplaintPath(row.n_status, row.s_ncp_no));
  const nextLabel = selected ? getNextButtonLabel(selected.n_status) : null;

  return (
    <div className={styles.stack}>
      <div className={styles.layout}>
        <Panel title="Search Notification">
          <ComplaintSearchForm
            initialFilters={filters}
            onSearch={handleSearch}
            isLoading={isLoading}
            createdByOptions={createdByOptions}
            plantOptions={plantOptions}
            showAdminCheck={isEightDAdmin()}
          />
        </Panel>
        {complaints.length > 0 && (
          <Panel title="Status Summary">
            <div className={styles.chartBox}><StatusPieChart slices={slices} /></div>
          </Panel>
        )}
      </div>

      <Panel title="Notifications">
        {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}
        <ComplaintTable
          complaints={complaints}
          isLoading={isLoading}
          selectedNcp={selected?.s_ncp_no}
          onSelect={(row) => setSelection({ list: complaints, ncp: row.s_ncp_no })}
          onOpen={open}
          onView={(row) => setViewNcp(row.s_ncp_no)}
        />
        {nextLabel && (
          <div className={styles.nextRow}>
            <Button variant="success" onClick={() => open(selected)}>{nextLabel}</Button>
          </div>
        )}
      </Panel>

      <ComplaintDetailModal ncpNo={viewNcp} onClose={() => setViewNcp(null)} />
    </div>
  );
}