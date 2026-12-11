import React, { useState } from 'react';
import { CheckCircle2, Lock, X } from 'lucide-react';
import { Button, ConfirmDialog, Modal, TextField } from '../../../../components/ui';
import { CAUSE_REMARK_MAX_LENGTH } from '../../constants/eightDConstants';
import { EMPTY_EXTRA_CAUSE } from '../../utils/extraCauses';
import styles from './ExtraCausesModal.module.css';

const REMOVE_FAILED = 'Could not remove this cause. A cause whose why-why analysis has started cannot be removed.';

/**
 * "Add more causes" window of one fishbone category (legacy #fishbone modal).
 * savedCauses are the rows as saved; the window keeps its own copy while the user types, so it is mounted fresh every time it opens.
 * A cause that was saved as ticked is locked (like in the diagram) and can only be removed.
 */
export default function ExtraCausesModal({ category, savedCauses, canEdit, isSaving, isWhyWhyStarted, onSave, onClose }) {
  const [causes, setCauses] = useState(savedCauses);
  const [removeIndex, setRemoveIndex] = useState(null);

  const setCause = (index, patch) => setCauses((current) => current.map((cause, i) => (i === index ? { ...cause, ...patch } : cause)));

  // Removing a cause saves all rows with that one emptied (legacy: delete = clear + save).
  const confirmRemove = async () => {
    const cleared = causes.map((cause, i) => (i === removeIndex ? EMPTY_EXTRA_CAUSE : cause));
    setRemoveIndex(null);
    if (await onSave(cleared, REMOVE_FAILED)) setCauses(cleared);
  };

  return (
    <Modal
      isOpen
      size="xl"
      title={`${category.label} - add more causes`}
      onClose={onClose}
      closeOnOverlay={false}
      closeOnEsc={false}
      footerActions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>Close</Button>
          {canEdit && <Button variant="success" onClick={() => onSave(causes)} loading={isSaving}>Save</Button>}
        </>
      }
    >
      <p className={styles.hint}>Add more causes related to {category.label}. Tick the cause that is most affected, then click Save.</p>
      {!canEdit && <p className={styles.hint}>These causes can be changed only by the user who created the notification.</p>}

      <div className={styles.scroll}>
        <table className={styles.table}>
          <colgroup>
            <col className={styles.colNumber} />
            <col className={styles.colPick} />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Check</th>
              <th>Causes</th>
              <th>Validation of Cause</th>
            </tr>
          </thead>
          <tbody>
            {causes.map((cause, index) => {
              const number = index + 1;
              const isLocked = savedCauses[index].picked;
              const whyWhyStarted = isLocked && isWhyWhyStarted(savedCauses[index].text);
              return (
                <tr key={number}>
                  <td className={styles.number}>{number}</td>
                  <td>
                    {isLocked ? (
                      <span className={styles.locked}>
                        <CheckCircle2 size={16} className={styles.lockedMark} role="img" aria-label="Selected for root cause analysis" />
                        {canEdit && (whyWhyStarted ? (
                          <Lock size={14} role="img" aria-label="Why-why analysis started, this cause cannot be removed" />
                        ) : (
                          <button type="button" className={styles.removeBtn} aria-label={`Remove cause ${number}`} title="Remove cause" onClick={() => setRemoveIndex(index)}>
                            <X size={14} aria-hidden="true" />
                          </button>
                        ))}
                      </span>
                    ) : (
                      <input
                        type="checkbox"
                        className={styles.pick}
                        aria-label={`Select cause ${number} as most affected cause`}
                        checked={cause.picked}
                        disabled={!canEdit || !cause.text.trim()}
                        onChange={(e) => setCause(index, { picked: e.target.checked })}
                      />
                    )}
                  </td>
                  <td>
                    <TextField size="sm" name={`cause${number}`} aria-label={`Cause ${number}`} value={cause.text} onChange={(e) => setCause(index, { text: e.target.value })} multiline rows={2} disabled={!canEdit || isLocked} />
                  </td>
                  <td>
                    <TextField size="sm" name={`remark${number}`} aria-label={`Validation of cause ${number}`} value={cause.remark} onChange={(e) => setCause(index, { remark: e.target.value })} maxLength={CAUSE_REMARK_MAX_LENGTH} multiline rows={2} disabled={!canEdit || !cause.text.trim()} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={removeIndex !== null}
        title="Remove cause"
        message="Please note: all the data related to this cause will be removed. Do you want to continue?"
        confirmText="Remove"
        tone="danger"
        loading={isSaving}
        onConfirm={confirmRemove}
        onCancel={() => setRemoveIndex(null)}
      />
    </Modal>
  );
}