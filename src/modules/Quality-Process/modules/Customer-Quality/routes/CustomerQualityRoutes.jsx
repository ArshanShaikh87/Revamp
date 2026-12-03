import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ComplaintStatusPage from '../pages/ComplaintStatusPage';
import { CUSTOMER_QUALITY_BASE_PATH } from '../constants/customerQualityConstants';

/** Routes under /quality_process/customer-quality/* */
export function CustomerQualityRoutes() {
  return (
    <Routes>
      <Route index element={<ComplaintStatusPage />} />
      {/* Unknown sub-path: go back to the module's entry page */}
      <Route path="*" element={<Navigate to={CUSTOMER_QUALITY_BASE_PATH} replace />} />
    </Routes>
  );
}