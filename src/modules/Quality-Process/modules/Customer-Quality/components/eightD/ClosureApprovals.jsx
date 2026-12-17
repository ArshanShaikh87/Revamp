import React, { useState } from 'react';
import { Button, ConfirmDialog, SearchableSelect, SelectField, TextField } from '../../../../components/ui';
import useEmployeeOptions from '../../hooks/useEmployeeOptions';
import { APPROVAL, plantFor, ROLE_NAMES, statusLabel, withSavedApprover } from '../../utils/approvals';
import ClosureSection from './ClosureSection';
import styles from './ProblemClosureTab.module.css';

const STATUS_CLASS = [styles.statusNone, styles.statusPending, styles.statusApproved, styles.statusRejected];

/** One head's approval: who, plant, status, remarks, and the buttons the current user is allowed to use. */
function ApprovalSection({ role, title, options, value, onValueChange, plant, selectDisabled, statusCode, info, savedRemarks, notice, canSend, canDecide, busy, onSend, onDecide }) {
  const roleName = ROLE_NAMES[role];
  const [remarks, setRemarks] = useState('');
  const [confirm, setConfirm] = useState(null); // 'send' | 'Approved' | 'Rejected'
  const [selectError, setSelectError] = useState('');

  const askToSend = () => {
    if (!value) {
      setSelectError(`Please select a ${roleName} for approval.`);
      return;
    }
    setConfirm('send');
  };

  const handleConfirm = async () => {
    const action = confirm;
    const worked = action === 'send' ? await onSend() : await onDecide(action, remarks.trim());
    if (worked && action !== 'send') setRemarks('');
    setConfirm(null);
  };

  const messages = {
    send: `Are you sure you want to send this report for ${roleName} approval?`,
    Approved: `Approve this report as ${roleName}?`,
    Rejected: `Reject this report as ${roleName}?`,
  };

  return (
    <ClosureSection title={title}>
      <div className={styles.approvalGrid}>
        <SelectField
          label={roleName}
          name={`${role}-select`}
          value={value}
          onChange={(e) => {
            setSelectError('');
            onValueChange(e.target.value);
          }}
          options={options}
          placeholder={`Select ${roleName}`}
          error={selectError}
          disabled={selectDisabled || busy}
        />
        <TextField label="Plant name" name={`${role}-plant`} value={plant} onChange={() => {}} disabled />
        {canSend && (
          <div className={styles.formActions}>
            <Button variant="primary" size="sm" onClick={askToSend} loading={busy}>Send for approval</Button>
          </div>
        )}
      </div>

      <p className={styles.statusLine}>
        <strong>Approval status:</strong> <span className={[styles.statusLabel, STATUS_CLASS[statusCode]].join(' ')}>{statusLabel(statusCode)}</span>
      </p>
      {savedRemarks && <p className={styles.remarksText}><strong>Remarks:</strong> {savedRemarks}</p>}
      {info && <p className={styles.helpNote}>{info}</p>}
      {notice && <p className={styles.notice}>{notice}</p>}

      {canDecide && (
        <div className={styles.decisionRow}>
          <TextField label="Remarks (optional)" name={`${role}-remarks`} value={remarks} onChange={(e) => setRemarks(e.target.value)} multiline rows={2} disabled={busy} />
          <div className={styles.buttons}>
            <Button variant="primary" size="sm" onClick={() => setConfirm('Approved')} disabled={busy}>Approve</Button>
            <Button variant="danger" size="sm" onClick={() => setConfirm('Rejected')} disabled={busy}>Reject</Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm !== null}
        title={confirm === 'send' ? 'Send for approval' : `${confirm === 'Approved' ? 'Approve' : 'Reject'} report`}
        message={confirm ? messages[confirm] : ''}
        confirmText={confirm === 'send' ? 'Send' : confirm}
        tone={confirm === 'Rejected' ? 'danger' : 'primary'}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </ClosureSection>
  );
}

/** The creator adds a Quality Head, an assigned Quality Head adds a Unit Head (legacy "Add New Quality Head / Unit Head"). */
function AddApproverSection({ role, plants, busy, onAdd }) {
  const { employees, error: employeesError } = useEmployeeOptions();
  const [user, setUser] = useState('');
  const [plant, setPlant] = useState('');
  const [errors, setErrors] = useState({});

  const submit = async () => {
    const found = { user: user ? '' : 'Required', plant: plant ? '' : 'Required' };
    setErrors(found);
    if (found.user || found.plant) return;
    const email = user.includes('@') ? user : `${user}@eplglobal.com`;
    if (await onAdd({ name: user, email, plant, role })) {
      setUser('');
      setPlant('');
    }
  };

  return (
    <ClosureSection title={`Add new ${ROLE_NAMES[role]}`} hint="Select the user from the list and the plant. The new person then appears in the dropdown below.">
      {employeesError && <p className={styles.error} role="alert">{employeesError}</p>}
      <div className={styles.approvalGrid}>
        <SearchableSelect label="User" name="newApproverUser" value={user} onChange={(e) => { setUser(e.target.value); setErrors((c) => ({ ...c, user: '' })); }} options={employees} placeholder="Search or select a user" error={errors.user} disabled={busy} required />
        <SelectField label="Plant name" name="newApproverPlant" value={plant} onChange={(e) => { setPlant(e.target.value); setErrors((c) => ({ ...c, plant: '' })); }} options={plants} placeholder="Select plant" error={errors.plant} disabled={busy} required />
        <TextField label="Role" name="newApproverRole" value={ROLE_NAMES[role]} onChange={() => {}} disabled />
        <div className={styles.formActions}>
          <Button variant="primary" size="sm" onClick={submit} loading={busy}>Add {ROLE_NAMES[role]}</Button>
        </div>
      </div>
    </ClosureSection>
  );
}

/** Add-user form, Quality Head approval and Unit Head approval of the closure page. `approvals` is the result of useApprovals. */
export default function ClosureApprovals({ approvals, canEdit }) {
  const { ready, error, row, view, qhOptions, uhOptions, plants, busyKey, send, decide, addApprover } = approvals;
  const [qhDraft, setQhDraft] = useState(null); // null = the dropdown shows the head saved on the report
  const [uhDraft, setUhDraft] = useState(null);

  if (!ready) return error ? <p className={styles.error} role="alert">{error}</p> : null;

  const qhValue = qhDraft ?? row.s_quality_head ?? '';
  const uhValue = uhDraft ?? row.s_unit_head ?? '';
  const qhList = withSavedApprover(qhOptions, row.s_quality_head, row.s_quality_head_plant);
  const uhList = withSavedApprover(uhOptions, row.s_unit_head, row.s_unit_head_plant);

  const sendTo = (role, value, options, setDraft, savedPlant) => async () => {
    const worked = await send(role, value, plantFor(options, value, savedPlant));
    if (worked) setDraft(null);
    return worked;
  };

  return (
    <>
      {canEdit && view.addRole && <AddApproverSection role={view.addRole} plants={plants} busy={busyKey === 'add'} onAdd={addApprover} />}

      <ApprovalSection
        role="QH"
        title="Quality Head approval"
        options={qhList}
        value={qhValue}
        onValueChange={setQhDraft}
        plant={plantFor(qhList, qhValue, row.s_quality_head_plant)}
        selectDisabled={!(canEdit && view.qh.canSend)}
        statusCode={view.qh.code}
        savedRemarks={row.s_qh_remarks}
        info={view.qh.unitRejected ? 'The Quality Head approved this report, but the Unit Head rejected it. Send it for approval again.' : ''}
        canSend={canEdit && view.qh.canSend}
        canDecide={canEdit && view.qh.canDecide}
        busy={busyKey === 'send:QH' || busyKey === 'decide:QH'}
        onSend={sendTo('QH', qhValue, qhList, setQhDraft, row.s_quality_head_plant)}
        onDecide={(decision, remarks) => decide('QH', decision, remarks)}
      />

      <ApprovalSection
        role="UH"
        title="Unit Head approval"
        options={uhList}
        value={uhValue}
        onValueChange={setUhDraft}
        plant={plantFor(uhList, uhValue, row.s_unit_head_plant)}
        selectDisabled={!(canEdit && view.uh.canSend)}
        statusCode={view.uh.code}
        savedRemarks={row.s_uh_remarks}
        notice={view.uh.waitingForQh ? 'Quality Head approval is required before sending to the Unit Head.' : ''}
        canSend={canEdit && view.uh.canSend}
        canDecide={canEdit && view.uh.canDecide}
        busy={busyKey === 'send:UH' || busyKey === 'decide:UH'}
        onSend={sendTo('UH', uhValue, uhList, setUhDraft, row.s_unit_head_plant)}
        onDecide={(decision, remarks) => decide('UH', decision, remarks)}
      />
    </>
  );
}