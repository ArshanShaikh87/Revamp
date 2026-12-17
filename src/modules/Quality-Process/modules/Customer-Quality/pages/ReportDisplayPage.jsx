import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, PageHeader } from '../../../components/ui';
import useQueryParams from '../../../hooks/useQueryParams';
import { D0Section, D1Section, D2Section, D3Section, ReportHeader } from '../components/report/ReportSections';
import styles from '../components/report/ReportDisplay.module.css';
import { CUSTOMER_QUALITY_BASE_PATH } from '../constants/customerQualityConstants';
import useReportData from '../hooks/useReportData';
import { parseReportTarget } from '../utils/report';

/** 8D Problem Resolution Report (legacy /pro_report_display): the whole 8D of a notification, read only and printable. */
export default function ReportDisplayPage() {
  const navigate = useNavigate();
  const { params } = useQueryParams();
  const { ncpNo } = parseReportTarget(params);
  const { report, error, hasLoaded } = useReportData(ncpNo);

  let message = '';
  if (!ncpNo) message = 'Invalid link: the notification number is missing.';
  else if (error) message = error;
  else if (!hasLoaded) message = 'Loading...';
  else if (!report) message = 'This notification was not found.';

  return (
    <div className="page-container">
      <div className={styles.noPrint}>
        <PageHeader title="8D Report" subtitle={ncpNo ? `Notification ${ncpNo}` : ''} />
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate(CUSTOMER_QUALITY_BASE_PATH)}>Back to Customer Quality</Button>
          {report && <Button variant="success" onClick={() => window.print()}>Print</Button>}
        </div>
      </div>

      {message && <p className={error || !ncpNo || (hasLoaded && !report) ? styles.error : styles.note} role="alert">{message}</p>}
      {report && (
        <div className={`${styles.sheet} ${styles.printArea}`}>
          <h2 className={styles.title}>8D - PROBLEM RESOLUTION REPORT</h2>
          <ReportHeader record={report.record} batches={report.batches} />
          <D0Section record={report.record} />
          <D1Section team={report.team} />
          <D2Section record={report.record} />
          <D3Section containment={report.containment} />
        </div>
      )}
    </div>
  );
}