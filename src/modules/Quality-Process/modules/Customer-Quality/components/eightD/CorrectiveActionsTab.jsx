import React, { useMemo, useState } from 'react';
import { ConfirmDialog, Panel, useToast } from '../../../../components/ui';
import useCorrectiveActions from '../../hooks/useCorrectiveActions';
import useEmployeeOptions from '../../hooks/useEmployeeOptions';
import { isSameUser } from '../../utils/containment';
import { actionGroupKey } from '../../utils/correctiveActions';
import ActionSection from './ActionSection';
import styles from './CorrectiveActionsTab.module.css';

const PANEL_TITLE = 'CORRECTIVE ACTIONS / LONG TERM ACTION';

/**
 * D5 Corrective Actions / Long Term Action (legacy #5): one tab per root cause (and the systematic failure assessment),
 * each with its Occurrence and Non-Detection actions. The main user (creator of the notification) adds, edits and deletes;
 * an assigned user can edit only the actions assigned to them.
 */
export default function CorrectiveActionsTab({ ncpNo, userId, canEdit, detail, complaintStatus }) {
  const toast = useToast();
  const mailContext = useMemo(
    () => ({
      complaintStatus,
      productName: detail?.s_compl_on_mat_desc,
      complaintDescription: `${detail?.s_damage_code ?? ''} : ${detail?.s_damage_code_desc ?? ''}`,
      customerName: detail?.s_cust_name,
    }),
    [complaintStatus, detail]
  );
  const { tabs, groups, isMainUser, error, ready, busyKey, save, remove } = useCorrectiveActions({ ncpNo, userId, mailContext, toast });
  const { employees, error: employeesError } = useEmployeeOptions();
  const [activeKey, setActiveKey] = useState(null);
  const [rowToDelete, setRowToDelete] = useState(null);

  if (!ready) {
    return (
      <Panel title={PANEL_TITLE} className={styles.panelWide}>
        <p className={error ? styles.error : styles.note} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>
      </Panel>
    );
  }

  const active = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];
  const countFor = (tab) => tab.kinds.reduce((total, kind) => total + (groups.get(actionGroupKey(tab.key, kind.key))?.length ?? 0), 0);

  const confirmDelete = async () => {
    await remove(rowToDelete);
    setRowToDelete(null);
  };

  return (
    <Panel title={PANEL_TITLE} className={styles.panelWide}>
      <p className={styles.tagline}>As soon as the root cause of the problem has been identified, it is possible to search for the best possible solution.</p>
      {!canEdit && <p className={styles.note}>This notification is not in 8D progress, so it cannot be edited.</p>}
      {canEdit && !isMainUser && <p className={styles.note}>You can update only the actions assigned to you.</p>}
      {employeesError && <p className={styles.error} role="alert">{employeesError}</p>}

      <div className={styles.pills} role="tablist" aria-label="Root causes">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={tab.key === active.key}
            className={[styles.pill, tab.key === active.key && styles.pillActive].filter(Boolean).join(' ')}
            onClick={() => setActiveKey(tab.key)}
          >
            {tab.label}
            <span className={styles.count}>{countFor(tab)}</span>
          </button>
        ))}
      </div>

      <div className={styles.context}>
        {active.causes.map((cause) => (
          <div key={cause.title} className={styles.cause}>
            <p className={styles.causeTitle}>{cause.title}</p>
            {active.kinds.map((kind) => (
              <p key={kind.key} className={styles.whyLine}>
                <span className={styles.whyLabel}>{kind.key}: </span>
                {cause.lastWhy[kind.key] || 'No why-why analysis available.'}
              </p>
            ))}
          </div>
        ))}
      </div>

      <div className={styles.kinds}>
        {active.kinds.map((kind) => {
          const targetKey = actionGroupKey(active.key, kind.key);
          return (
            <ActionSection
              key={targetKey}
              kind={kind}
              rows={groups.get(targetKey) ?? []}
              employees={employees}
              canAdd={canEdit && isMainUser}
              canEditRow={(row) => canEdit && (isMainUser || isSameUser(row.s_col_3, userId))}
              canDeleteRow={() => canEdit && isMainUser}
              busyKey={busyKey}
              targetKey={targetKey}
              onSave={(form, saved) => save({ key: targetKey, sequence: active.key, kind: kind.key, reference: active.causes[0]?.lastWhy[kind.key] ?? '' }, form, saved)}
              onDelete={setRowToDelete}
            />
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={rowToDelete !== null}
        title="Delete action"
        message="Delete this corrective action?"
        confirmText="Delete"
        tone="danger"
        loading={busyKey !== null && busyKey.startsWith('delete:')}
        onConfirm={confirmDelete}
        onCancel={() => setRowToDelete(null)}
      />
    </Panel>
  );
}