import React from 'react';
import { Routes, Route } from 'react-router-dom';

import { ToastProvider } from '../components/ui';
import QualityProcessHome from '../pages/QualityProcessHome';
import { CustomerQualityRoutes } from '../modules/Customer-Quality/routes/CustomerQualityRoutes';
import HmpAuditPlaceholder from '../pages/HmpAuditPlaceholder';
import SupplierQualityPlaceholder from '../pages/SupplierQualityPlaceholder';

export function QualityProcessRoutes() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<QualityProcessHome />} />
        <Route path="customer-quality/*" element={<CustomerQualityRoutes />} />
        <Route path="hmp-audit/*" element={<HmpAuditPlaceholder />} />
        <Route path="supplier-quality/*" element={<SupplierQualityPlaceholder />} />
      </Routes>
    </ToastProvider>
  );
}
