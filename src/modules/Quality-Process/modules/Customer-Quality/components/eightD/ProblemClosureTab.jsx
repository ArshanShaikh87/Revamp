import React, { useState } from 'react';
import { Button, DateField, Panel, TextField, useToast } from '../../../../components/ui';
import useProblemClosure from '../../hooks/useProblemClosure';
import { CLOSURE_TITLE, formatClosureDate, PROGRESS_STAGES, toLocalIsoDate } from '../../utils/closure';
import styles from './ProblemClosureTab.module.css';

const PANEL_TITLE = 'PROBLEM CLOSURE & SIGN-OFF';

import useApprovals from '../../hooks/useApprovals';
import ClosureApprovals from './ClosureApprovals';
import Section from './ClosureSection';
import CompleteReportSection from './CompleteReportSection';

/**
 * Problem Closure & Sign-off (legacy #8). Part 1: the progress summary with the closure date, the D1 team as sign-off list,
 * and the total time. Only the creator of the notification sets the closure date.
 */
export default function ProblemClosureTab({ ncpNo, userId, canEdit, complaintStatus, isActive, onCompleted }) {
  const toast = useToast();
  const { dates, days, closure, team, reportClosedOn, isMainUser, error, ready, isSaving, saveClosure } = useProblemClosure({ ncpNo, userId, canEdit, toast, isActive });
  const [draft, setDraft] = useState(null); // null = the field shows the saved closure date
  const approvals = useApprovals({ ncpNo, userId, complaintStatus, toast, isActive });
  if (!ready) {
    return (
      <Panel title={PANEL_TITLE} className={styles.panelWide}>
        <p className={error ? styles.error : styles.note} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>
      </Panel>
    );
  }

  const canManage = canEdit && isMainUser;
  const savedClosureDate = toLocalIsoDate(closure?.s_col_3);
  const closureValue = draft ?? savedClosureDate;

  const handleSave = async () => {
    if (await saveClosure(closureValue)) setDraft(null);
  };

  return (
    <Panel title={PANEL_TITLE} className={styles.panelWide}>
      {!canEdit && <p className={styles.note}>This notification is not in 8D progress, so it cannot be edited.</p>}
      {canEdit && !isMainUser && <p className={styles.note}>Only the creator of this notification can set the closure date.</p>}

      <Section title="Problem progress summary" hint="Each date comes from the step itself. Only the closure date is entered here.">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Problem Closure</th>
                <th>Completion</th>
              </tr>
            </thead>
            <tbody>
              {PROGRESS_STAGES.map((stage) => (
                <tr key={stage.label}>
                  <td data-label="Stage" className={styles.stageCell}>{stage.title}</td>
                  <td data-label="Completion" className={styles.nowrap}>{formatClosureDate(dates[stage.label]) || '--'}</td>
                </tr>
              ))}
              <tr>
                <td data-label="Stage" className={styles.stageCell}>{CLOSURE_TITLE}</td>
                <td data-label="Completion" className={styles.nowrap}>{formatClosureDate(savedClosureDate) || '--'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {canManage && (
          <div className={styles.closureForm}>
            <DateField allowFuture label="Closure date" name="closureDate" value={closureValue} onChange={(e) => setDraft(e.target.value)} disabled={isSaving} required />
            <div className={styles.formActions}>
              <Button variant="primary" size="sm" onClick={handleSave} loading={isSaving}>Save closure date</Button>
            </div>
          </div>
        )}
      </Section>

      <Section title="Closure sign-off" hint="The members of the D1 team.">
        {team.length === 0 && <p className={styles.empty}>No team members added in D1 yet.</p>}
        {team.length > 0 && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Team Member</th>
                  <th>Area</th>
                </tr>
              </thead>
              <tbody>
                {team.map((member) => (
                  <tr key={member.n_user_no}>
                    <td data-label="Team Member" className={styles.stageCell}>{member.s_user_name}</td>
                    <td data-label="Area">{member.s_dept || '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Time and closure">
        <div className={styles.stats}>
          <TextField label="Total time required for rejected product analysis (days)" name="totalTime" value={String(days)} onChange={() => {}} placeholder="Calculated when D6 is done" disabled />
          <TextField label="Report closure date" name="reportClosedOn" value={formatClosureDate(reportClosedOn)} onChange={() => {}} placeholder="Set when the report is completed" disabled />
        </div>
        <p className={styles.helpNote}>Total time covers the determination of root cause, corrective action and monitoring effectiveness of implementation.</p>
      </Section>

        <ClosureApprovals approvals={approvals} canEdit={canEdit} />
        
        <CompleteReportSection
        ncpNo={ncpNo}
        userId={userId}
        canEdit={canEdit}
        canComplete={approvals.view.canComplete}
        days={days}
        closureDate={savedClosureDate}
        onCompleted={onCompleted}
      />
    </Panel>
  );
}