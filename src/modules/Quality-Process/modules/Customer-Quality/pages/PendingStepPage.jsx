import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, PageHeader, Panel } from '../../../components/ui';
import useQueryParams from '../../../hooks/useQueryParams';
import { CUSTOMER_QUALITY_BASE_PATH } from '../constants/customerQualityConstants';

/** Temporary target of the links to legacy pages that are migrated in later steps (8D form, approval, report ...). */
export default function PendingStepPage({ title }) {
  const navigate = useNavigate();
  const { params } = useQueryParams();

  return (
    <div className="page-container">
      <PageHeader title={title} subtitle="This page is not migrated yet" />
      <Panel title="Received parameters">
        <pre>{JSON.stringify(params, null, 2)}</pre>
        <Button variant="secondary" onClick={() => navigate(CUSTOMER_QUALITY_BASE_PATH)}>Back to Customer Quality</Button>
      </Panel>
    </div>
  );
}