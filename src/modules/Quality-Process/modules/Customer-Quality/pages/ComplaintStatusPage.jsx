import React, { useMemo, useState } from 'react';
import { PageHeader, Tabs } from '../../../components/ui';
import SearchTab from '../components/complaints/SearchTab';
import CompletedNotificationsTab from '../components/complaints/CompletedNotificationsTab';
import ComplaintReportTab from '../components/report/ComplaintReportTab';
import GuideTab from '../components/GuideTab';
import ComingSoonTab from '../components/ComingSoonTab';
import { isEightDAdmin } from '../utils/sessionUser';

/** Entry page of Customer Quality (legacy: /customer_quality = status_noti.html). */
export default function ComplaintStatusPage() {
  const [activeKey, setActiveKey] = useState('search');

  const tabs = useMemo(() => {
    const adminTabs = isEightDAdmin()
      ? [
          { key: 'locAuth', label: 'Loc Auth', content: <ComingSoonTab title="Authorization Form" /> },
          { key: 'corporateDashboard', label: 'Corporate Dashboard', content: <ComingSoonTab title="Corporate Dashboard" /> },
        ]
      : [];

    return [
      { key: 'search', label: 'Search and Start 8D', content: <SearchTab /> },
      { key: 'completed', label: 'Completed Notifications', content: <CompletedNotificationsTab isActive={activeKey === 'completed'} /> },
      { key: 'report', label: 'Report', content: <ComplaintReportTab /> },
      { key: 'guide', label: 'Guide', content: <GuideTab /> },
      ...adminTabs,
      { key: 'plantDashboard', label: 'Plant Dashboard', content: <ComingSoonTab title="Plant Dashboard" /> },
      { key: 'pptReport', label: 'PPT Report', content: <ComingSoonTab title="PPT Report" /> },
    ];
  }, [activeKey]);

  return (
    <div className="page-container">
      <PageHeader title="8D Customer Complaint Response" subtitle="Systematic approach towards complaint resolution" />
      {/* keepMounted: the search filters and results survive tab switches, like the legacy jQuery tabs */}
      <Tabs tabs={tabs} activeKey={activeKey} onChange={setActiveKey} keepMounted />
    </div>
  );
}