import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../../context/AuthContext';
import { Button, PageHeader, Panel, Tabs, useToast } from '../../../components/ui';
import useQueryParams from '../../../hooks/useQueryParams';
import useEightDComplaint from '../hooks/useEightDComplaint';
import NotificationSummary from '../components/approval/NotificationSummary';
import ComingSoonTab from '../components/ComingSoonTab';
import ProblemDefinitionTab from '../components/eightD/ProblemDefinitionTab';
import TeamTab from '../components/eightD/TeamTab';
import { COMPLAINT_STATUS, CUSTOMER_QUALITY_BASE_PATH, CUSTOMER_QUALITY_PATHS } from '../constants/customerQualityConstants';
import { EIGHT_D_TABS } from '../constants/eightDConstants';
import pageStyles from '../components/CustomerQualityTabs.module.css';
import styles from '../components/eightD/eightD.module.css';
import ContainmentTab from '../components/eightD/ContainmentTab';
import FishboneTab from '../components/eightD/FishboneTab';
import SystematicFailureTab from '../components/eightD/SystematicFailureTab';
import RootCauseAnalysisTab from '../components/eightD/RootCauseAnalysisTab';
import CorrectiveActionsTab from '../components/eightD/CorrectiveActionsTab';
import MonitoringTab from '../components/eightD/MonitoringTab';
import PreventionTab from '../components/eightD/PreventionTab';
import ProblemAwarenessTab from '../components/eightD/ProblemAwarenessTab';
import ReviewTab from '../components/eightD/ReviewTab';
import { sendClosureMail } from '../../../services/customer/eightDApi';
import ProblemClosureTab from '../components/eightD/ProblemClosureTab';
import DmsNumberDialog from '../components/eightD/DmsNumberDialog';


/** 8D form of a notification (legacy /quality_process = sprReport.html). Step 1: page shell + D1 Create Team. */
export default function EightDPage() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const { params, setSearchParams } = useQueryParams();
  const ncpNo = params.ncp;
  const { detail, status, reload } = useEightDComplaint(ncpNo);
  // The open step lives in the URL (?step=d6), so a refresh stays on the same step.
const stepFromUrl = EIGHT_D_TABS.some((tab) => tab.key === params.step) ? params.step : EIGHT_D_TABS[0].key;
const activeKey = stepFromUrl;
const setActiveKey = useCallback(
  (key) => setSearchParams((current) => { const next = new URLSearchParams(current); next.set('step', key); return next; }, { replace: true }),
  [setSearchParams]
);
  const goToSearch = () => navigate(CUSTOMER_QUALITY_BASE_PATH);
  const toast = useToast();
  const [nextBlocks, setNextBlocks] = useState({}); // per tab: why "Next" must wait (D3: assigned users must be mailed, SFA: at least 3 whys)
  const nextBlockSetters = useMemo(
    () => Object.fromEntries(['d3','d4', 'sfa', 'rca'].map((key) => [key, (message) => setNextBlocks((current) => (current[key] === message ? current : { ...current, [key]: message }))])),
    []
  );
  const [dmsNumber, setDmsNumber] = useState(null); // DMS code shown right after the report was completed
const handleCompleted = useCallback(
  async ({ dmsNumber: issued } = {}) => {
    reload({ silent: true });
    if (issued) setDmsNumber(issued);
  },
  [reload]
);
const openReport = () => navigate(`${CUSTOMER_QUALITY_PATHS.report}?status=${COMPLAINT_STATUS.COMPLETED}_${encodeURIComponent(ncpNo)}`);
  const index = EIGHT_D_TABS.findIndex((tab) => tab.key === activeKey);
  const percent = Math.round(((index + 1) / EIGHT_D_TABS.length) * 100);

  const canEdit = Number(detail?.n_status) === COMPLAINT_STATUS.IN_PROGRESS; // legacy saves only while 8D is in progress

  const tabs = useMemo(() => {
    const contentByKey = {
      d1: <TeamTab ncpNo={ncpNo} userId={userId} />,
      d5: <CorrectiveActionsTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} detail={detail} complaintStatus={params.status} isActive={activeKey === 'd5'} />,
      d6: <MonitoringTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} isActive={activeKey === 'd6'} />,
      d7: <PreventionTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} detail={detail} complaintStatus={params.status} isActive={activeKey === 'd7'} />,
      awareness: <ProblemAwarenessTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} onSaved={() => setActiveKey('review')} />,
      review: <ReviewTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} isActive={activeKey === 'review'} />,
      closure: <ProblemClosureTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} complaintStatus={params.status} isActive={activeKey === 'closure'} onCompleted={handleCompleted}  />,
      d3: <ContainmentTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} detail={detail} complaintStatus={params.status} onNextBlockChange={nextBlockSetters.d3} />,
      d4: <FishboneTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} onNextBlockChange={nextBlockSetters.d4} />,
      sfa: <SystematicFailureTab ncpNo={ncpNo} canEdit={canEdit} onNextBlockChange={nextBlockSetters.sfa} />,
            rca: <RootCauseAnalysisTab ncpNo={ncpNo} canEdit={canEdit} onNextBlockChange={nextBlockSetters.rca} />,
      d2: <ProblemDefinitionTab ncpNo={ncpNo} userId={userId} canEdit={canEdit} onSaved={() => setActiveKey('d3')} />,
    };
    return EIGHT_D_TABS.map((tab) => ({ ...tab, content: contentByKey[tab.key] ?? <ComingSoonTab title={tab.label} /> }));
    }, [ncpNo, userId, canEdit, detail, params.status, nextBlockSetters, handleCompleted]);
  const goNext = () => {
  const block = nextBlocks[activeKey];
  if (block) {
    toast.error(block);
    return;
  }
    // Leaving the review step tells the D1 team that the report is ready for closure (legacy triggerClosureMail).
  // The backend sends this mail only once, so clicking Next again is harmless; a failed mail must not stop the user.
  if (activeKey === 'review' && canEdit) sendClosureMail(ncpNo).catch(() => {});
  setActiveKey(EIGHT_D_TABS[index + 1].key);
};

  if (!ncpNo) {
    return (
      <div className="page-container">
        <PageHeader title="8D Customer Complaint Response" subtitle="No notification number in the link" />
        <Button variant="secondary" onClick={goToSearch}>Back to Customer Quality</Button>
      </div>
    );
  }

  return (
    <div className={`page-container ${styles.pageWide}`}>
      <PageHeader title="8D Customer Complaint Response" subtitle="Systematic approach towards complaint resolution" />

      {status === 'loading' && <p className={pageStyles.muted}>Loading notification...</p>}
      {(status === 'error' || status === 'missing') && (
        <Panel title="Notification could not be loaded">
          <p className={pageStyles.error} role="alert">
            {status === 'missing' ? 'This notification was not found. Please check the notification number.' : 'Please check your connection and try again.'}
          </p>
          <div className={styles.actions}>
            {status === 'error' && <Button variant="secondary" onClick={reload}>Retry</Button>}
            <Button variant="secondary" onClick={goToSearch}>Back to Customer Quality</Button>
          </div>
        </Panel>
      )}

      {status === 'ready' && (
        <div className={pageStyles.stack}>
          <NotificationSummary detail={detail} />

          <div>
            <div className={styles.progress}>
              <p className={styles.progressText}>
                <span>{EIGHT_D_TABS[index].label}</span>
                <span>Step {index + 1} of {EIGHT_D_TABS.length}</span>
              </p>
              <div className={styles.progressTrack} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                <div className={styles.progressBar} style={{ width: `${percent}%` }} />
              </div>
            </div>

            <Tabs tabs={tabs} activeKey={activeKey} onChange={setActiveKey} keepMounted />

            <div className={styles.pager}>
              <Button variant="secondary" onClick={() => setActiveKey(EIGHT_D_TABS[index - 1].key)} disabled={index === 0}>Previous</Button>
              <Button variant="outline" onClick={goToSearch}>Back to Customer Quality</Button>
              <Button variant="primary" onClick={goNext} disabled={index === EIGHT_D_TABS.length - 1}>Next</Button>
            </div>
          </div>
        </div>
      )}
      <DmsNumberDialog isOpen={dmsNumber !== null} dmsNumber={dmsNumber ?? ''} onOpenReport={openReport} />
    </div>
  );
}