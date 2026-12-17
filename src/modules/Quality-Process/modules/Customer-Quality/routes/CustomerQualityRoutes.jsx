import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ComplaintStatusPage from '../pages/ComplaintStatusPage';
import PendingStepPage from '../pages/PendingStepPage';
import { CUSTOMER_QUALITY_BASE_PATH } from '../constants/customerQualityConstants';
import ApprovalNotiPage from '../pages/ApprovalNotiPage';
import EightDPage from '../pages/EightDPage';
import ReportDisplayPage from '../pages/ReportDisplayPage';

/** Routes under /quality_process/customer-quality/* */
export function CustomerQualityRoutes() {
  return (
    <Routes>
      <Route index element={<ComplaintStatusPage />} />
      {/* Targets of the links to pages that are migrated in later steps */}
      <Route path="eight-d" element={<EightDPage />} />
      <Route path="approval" element={<ApprovalNotiPage />} />
      <Route path="report" element={<ReportDisplayPage />} />
      <Route path="report-without-8d" element={<PendingStepPage title="Report without 8D" />} />
      <Route path="form/:variant" element={<PendingStepPage title="Complaint Form" />} />
      {/* Unknown sub-path: go back to the module's entry page */}
      <Route path="*" element={<Navigate to={CUSTOMER_QUALITY_BASE_PATH} replace />} />
    </Routes>
  );
}