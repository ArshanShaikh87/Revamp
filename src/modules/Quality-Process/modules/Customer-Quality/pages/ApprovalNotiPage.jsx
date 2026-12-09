import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../../context/AuthContext';
import { Button, PageHeader, Panel, Tabs, useToast } from '../../../components/ui';
import useQueryParams from '../../../hooks/useQueryParams';
import useApprovalForm from '../hooks/useApprovalForm';
import NotificationSummary from '../components/approval/NotificationSummary';
import ComplaintDetailsSection from '../components/approval/ComplaintDetailsSection';
import PreliminaryInvestigationSection from '../components/approval/PreliminaryInvestigationSection';
import BatchDetailsTab from '../components/approval/BatchDetailsTab';
import { COMPLAINT_STATUS, CUSTOMER_QUALITY_BASE_PATH, CUSTOMER_QUALITY_PATHS } from '../constants/customerQualityConstants';
import styles from '../components/CustomerQualityTabs.module.css';
import actionStyles from '../components/approval/approval.module.css';

// Fields of the Preliminary Investigation tab; every other validated field is on the Complaint Details tab.
const INVESTIGATION_FIELDS = ['retainedText', 'prodLogText'];

/** Approval of a notification (legacy /appr_noti = appr_noti.html). Step 5a: details + preliminary investigation. */
export default function ApprovalNotiPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { userId } = useAuth();
  const { params } = useQueryParams();
  const ncpNo = params.ncp;
  const approval = useApprovalForm({ ncpNo, userId, toast });
  const [activeKey, setActiveKey] = useState('details');
  const { form, detail } = approval;
  const goToSearch = () => navigate(CUSTOMER_QUALITY_BASE_PATH);

  // When validation fails, open the tab that holds the first mistake and bring that field into view.
  const handleSave = async () => {
    const invalidField = await approval.save();
    if (!invalidField) return;
    setActiveKey(INVESTIGATION_FIELDS.includes(invalidField) ? 'investigation' : 'details');
    requestAnimationFrame(() => {
      const element = document.getElementById(`field-${invalidField}`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element?.focus({ preventScroll: true });
    });
  };

  // Legacy "Start 8D": only when 8D was saved as Yes and the notification is in the 8D stage (status 2 / 0).
  const deliveryNo = detail?.s_delivery_no;
  const status = Number(detail?.n_status);
  const canStart8D = String(detail?.n_8d_approval) === '1' && [COMPLAINT_STATUS.IN_PROGRESS, COMPLAINT_STATUS.COMPLETED].includes(status);

  const tabs = useMemo(() => {
    const list = [{
      key: 'details',
      label: 'Complaint Details',
      content: (
        <ComplaintDetailsSection
          form={form} errors={approval.errors} setField={approval.setField} setApprove8d={approval.setApprove8d}
          categories={approval.categories} types={approval.types} classes={approval.classes}
        />
      ),
    }];
     // Legacy shows the investigation and batch sections (.8d_status_true) only when 8D is started.
    if (form.approve8d === '1') {
      list.push({ key: 'investigation', label: 'Preliminary Investigation', content: <PreliminaryInvestigationSection form={form} errors={approval.errors} setField={approval.setField} /> });
      list.push({ key: 'batch', label: 'Batch Details', content: <BatchDetailsTab deliveryNo={deliveryNo} /> });
    }
    return list;
  }, [form, deliveryNo, approval.errors, approval.setField, approval.setApprove8d, approval.categories, approval.types, approval.classes]);
  if (!ncpNo) {
    return (
      <div className="page-container">
        <PageHeader title="Approval Notification" subtitle="No notification number in the link" />
        <Button variant="secondary" onClick={goToSearch}>Back to Customer Quality</Button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <PageHeader title="8D Customer Complaint Response" subtitle="Systematic approach towards complaint resolution" />

      {approval.status === 'loading' && <p className={styles.muted}>Loading notification...</p>}
      {approval.status === 'error' && (
        <Panel title="Notification could not be loaded">
          <p className={styles.error} role="alert">Please check the notification number and try again.</p>
          <div className={actionStyles.actions}>
            <Button variant="secondary" onClick={approval.reload}>Retry</Button>
            <Button variant="secondary" onClick={goToSearch}>Back to Customer Quality</Button>
          </div>
        </Panel>
      )}

      {approval.status === 'ready' && detail && (
        <div className={styles.stack}>
          <NotificationSummary detail={detail} />
          <Panel title="Complaint Details">
            <Tabs tabs={tabs} activeKey={tabs.some((t) => t.key === activeKey) ? activeKey : 'details'} onChange={setActiveKey} keepMounted />
            <div className={actionStyles.actions}>
              <Button variant="success" onClick={handleSave} loading={approval.saving}>Save</Button>
              <Button variant="secondary" onClick={approval.reload} disabled={approval.saving}>Refresh</Button>
              {canStart8D && (
                <Button variant="outline" onClick={() => navigate(`${CUSTOMER_QUALITY_PATHS.eightD}?status=${status}&ncp=${encodeURIComponent(ncpNo)}`)}>Start 8D</Button>
              )}
              <Button variant="secondary" onClick={goToSearch}>Back</Button>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}