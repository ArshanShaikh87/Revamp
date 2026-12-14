import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Lock, Plus, X } from 'lucide-react';
import { Button, ConfirmDialog, Panel, useToast } from '../../../../components/ui';
import { CAUSES_PER_CATEGORY, FISHBONE_CATEGORIES } from '../../constants/eightDConstants';
import useFishbone from '../../hooks/useFishbone';
import { countCauses, hasInitialCauses, toExtraCauses } from '../../utils/extraCauses';
import { isSameUser } from '../../utils/containment';
import { EMPTY_CAUSE, hasAnyCause, isWhyWhyStarted } from '../../utils/fishbone';
import { BLOCK_HEIGHT, CELL_WIDTH_PERCENT, DIAGRAM_HEIGHT, GRID_COLUMNS, LAYOUT } from '../../utils/fishboneLayout';
import CauseLibraryModal from './CauseLibraryModal';
import { getCauseLibraryBlock } from '../../utils/causeLibrary';
import ExtraCausesModal from './ExtraCausesModal';
import FishboneBones from './FishboneBones';
import shared from './eightD.module.css';
import styles from './FishboneTab.module.css';

const NEED_ONE_CAUSE = 'Please add at least one problem text in any section (Material, Machine, Man, etc.) before saving.';
/** The backend keeps the "include the cause library in the report" flag as 1 / '1' / true on the fishbone row. */
const isShownInReport = (record) => [1, '1', true].includes(record?.n_show_in_report);
const REMOVE_FAILED = 'Could not remove this cause. A cause whose why-why analysis has started cannot be removed.';
/** One box of the diagram. The tick (or, once saved, the check mark + remove button) sits in the corner of the box like in the legacy drawing. */
function CauseRow({ number, cause, isLocked, whyWhyStarted, canEdit, onChange, onRemove }) {
  return (
    <li className={styles.cell}>
      <textarea
        className={`${styles.input} ${isLocked ? styles.inputLocked : ''}`}
        aria-label={`Cause ${number}`}
        value={cause.text}
        onChange={(e) => onChange({ text: e.target.value })}
        disabled={!canEdit || isLocked}
      />
      {isLocked ? (
        <>
          <CheckCircle2 size={16} className={styles.lockedMark} role="img" aria-label="Selected for root cause analysis" />
          {canEdit && (whyWhyStarted ? (
            <Lock size={14} className={styles.removeSlot} role="img" aria-label="Why-why analysis started, this cause cannot be removed" />
          ) : (
            <button type="button" className={`${styles.removeSlot} ${styles.removeBtn}`} aria-label={`Remove cause ${number}`} title="Remove cause" onClick={onRemove}>
              <X size={14} aria-hidden="true" />
            </button>
          ))}
        </>
      ) : (
        <input
          type="checkbox"
          className={styles.pick}
          aria-label={`Select cause ${number} as most affected cause`}
          title="Most affected cause"
          checked={cause.picked}
          disabled={!canEdit || !cause.text.trim()}
          onChange={(e) => onChange({ picked: e.target.checked })}
        />
      )}
    </li>
  );
}

function FishboneForm({ ncpNo, userId, saved, record, remarks, rootCauses, canEdit, canEditExtra, isSaving, onSave, onSaveExtra, onReload , onNextBlockChange }) {
  const toast = useToast();
  const [draft, setDraft] = useState(saved);
  const [error, setError] = useState('');
  const [removeIndex, setRemoveIndex] = useState(null);
  const [extraIndex, setExtraIndex] = useState(null); // category whose "add more causes" window is open
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  // Extra causes as saved, per category; the diagram shows how many each category already has.
  const extraByCategory = useMemo(() => FISHBONE_CATEGORIES.map(({ suffix }) => toExtraCauses(record, remarks, suffix)), [record, remarks]);
    
  // "Next" waits until every ticked cause is validated in the cause library; nobody can fix that on a closed notification.
  const nextBlock = useMemo(() => (canEdit ? getCauseLibraryBlock(saved, extraByCategory, rootCauses) : ''), [canEdit, saved, extraByCategory, rootCauses]);
  useEffect(() => {
    onNextBlockChange?.(nextBlock);
    return () => onNextBlockChange?.('');
  }, [nextBlock, onNextBlockChange]);

  const openExtra = (categoryIndex) => {
    if (!hasInitialCauses(saved.causes, categoryIndex)) {
      toast.error(`Please first fill up and save the initial causes of ${FISHBONE_CATEGORIES[categoryIndex].label}.`);
      return;
    }
    setExtraIndex(categoryIndex);
  };

  const setEffect = (effect) => setDraft((current) => ({ ...current, effect }));
  const setCause = (index, patch) => {
    setDraft((current) => ({ ...current, causes: current.causes.map((cause, i) => (i === index ? { ...cause, ...patch } : cause)) }));
    setError('');
  };

  const handleSave = async () => {
    if (!hasAnyCause(draft.causes)) {
      setError(NEED_ONE_CAUSE);
      return;
    }
    await onSave(draft);
  };

  // Removing a cause saves the whole grid with that cause emptied (legacy: delete = clear + save).
  const confirmRemove = async () => {
    const cleared = { ...draft, causes: draft.causes.map((cause, i) => (i === removeIndex ? EMPTY_CAUSE : cause)) };
    setRemoveIndex(null);
    if (await onSave(cleared, REMOVE_FAILED)) setDraft(cleared);
  };

  return (
    <>
      <p className={shared.hint}>Write down all the causes in each section, tick the most affected cause for the root cause analysis, then click Save.</p>
      <div className={styles.scroll}>
        <div
          className={styles.diagram}
          style={{
            '--row-height': `${LAYOUT.rowHeight}px`, '--row-gap': `${LAYOUT.rowGap}px`, '--title-height': `${LAYOUT.titleHeight}px`,
            '--block-height': `${BLOCK_HEIGHT}px`, '--spine-height': `${LAYOUT.spineHeight}px`, '--diagram-height': `${DIAGRAM_HEIGHT}px`,
            '--cell-width': `${CELL_WIDTH_PERCENT}%`, '--columns': GRID_COLUMNS,
          }}
        >
          <FishboneBones />
          {FISHBONE_CATEGORIES.map((category, categoryIndex) => {
            const isTop = categoryIndex < 3;
            return (
              <section
                key={category.key}
                className={`${styles.category} ${isTop ? styles.top : styles.bottom}`}
                style={{ gridColumn: (categoryIndex % 3) + 1, gridRow: isTop ? 1 : 3 }}
                aria-label={category.label}
              >
                <h4 className={styles.categoryTitle}>
                  {category.label}
                  <button type="button" className={styles.moreBtn} aria-label={`Add more causes to ${category.label}`} title="Add more causes" onClick={() => openExtra(categoryIndex)}>
                    <Plus size={14} aria-hidden="true" />
                    {countCauses(extraByCategory[categoryIndex]) > 0 && <span className={styles.moreCount}>{countCauses(extraByCategory[categoryIndex])}</span>}
                  </button>
                </h4>
                <ul className={styles.list}>
                  {Array.from({ length: CAUSES_PER_CATEGORY }, (_, position) => {
                    const index = categoryIndex * CAUSES_PER_CATEGORY + position;
                    const isLocked = saved.causes[index].picked;
                    return (
                      <CauseRow
                        key={index}
                        number={`${position + 1} of ${category.label}`}
                        cause={draft.causes[index]}
                        isLocked={isLocked}
                        whyWhyStarted={isLocked && isWhyWhyStarted(rootCauses, saved.causes[index].text, category.label)}
                        canEdit={canEdit}
                        onChange={(patch) => setCause(index, patch)}
                        onRemove={() => setRemoveIndex(index)}
                      />
                    );
                  })}
                </ul>
              </section>
            );
          })}
          <div className={styles.head}>
            <span className={styles.headTitle}>EFFECT</span>
            <textarea
              className={styles.input}
              aria-label="Effect (problem statement)"
              value={draft.effect}
              onChange={(e) => setEffect(e.target.value)}
              disabled={!canEdit}
            />
          </div>
        </div>
      </div>

      {error && <p className={shared.error} role="alert">{error}</p>}
      <div className={shared.actions}>
        {canEdit && <Button variant="success" onClick={handleSave} loading={isSaving}>Save</Button>}
        <Button variant="outline" onClick={() => setIsLibraryOpen(true)}>Cause Library</Button>
      </div>

      <ConfirmDialog
        isOpen={removeIndex !== null}
        title="Remove cause"
        message="Please note: all the data related to this cause will be removed. Do you want to continue?"
        confirmText="Remove"
        tone="danger"
        onConfirm={confirmRemove}
        onCancel={() => setRemoveIndex(null)}
      />

      {extraIndex !== null && (
        <ExtraCausesModal
          key={FISHBONE_CATEGORIES[extraIndex].key}
          category={FISHBONE_CATEGORIES[extraIndex]}
          savedCauses={extraByCategory[extraIndex]}
          canEdit={canEditExtra}
          isSaving={isSaving}
          isWhyWhyStarted={(text) => isWhyWhyStarted(rootCauses, text, FISHBONE_CATEGORIES[extraIndex].label)}
          onSave={(causes, failMessage) => onSaveExtra(FISHBONE_CATEGORIES[extraIndex].suffix, causes, failMessage)}
          onClose={() => setExtraIndex(null)}
        />
      )}
      {isLibraryOpen && (
        <CauseLibraryModal
          ncpNo={ncpNo}
          userId={userId}
          isShownInReport={isShownInReport(record)}
          extraByCategory={extraByCategory}
          canEdit={canEditExtra}
          onChanged={onReload}
          onClose={() => setIsLibraryOpen(false)}
        />
      )}
    </>
  );
}

/** D4 Cause Identification / Fish Bone (legacy #9). The six categories x three causes, and the extra causes of each category; the cause library follows. */
export default function FishboneTab({ ncpNo, userId, canEdit, onNextBlockChange }) {
  const toast = useToast();
  const { saved, record, remarks, createdBy, rootCauses, error, isSaving, save, saveExtra, reload } = useFishbone({ ncpNo, toast });
  // Like the legacy page, only the user who created the notification can change the extra causes.
  const canEditExtra = canEdit && (!createdBy || isSameUser(createdBy, userId));

  return (
    <Panel title="NEW ROOT CAUSE">
      <p className={shared.hint}>Analyse and identify all causes that explain why the problem occurred.</p>
      {!saved && <p className={error ? shared.error : shared.hint} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>}
      {saved && (
        <FishboneForm
          ncpNo={ncpNo}
          userId={userId}
          saved={saved}
          record={record}
          remarks={remarks}
          rootCauses={rootCauses}
          canEdit={canEdit}
          canEditExtra={canEditExtra}
          isSaving={isSaving}
          onSave={save}
          onSaveExtra={saveExtra}
          onReload={reload}
          onNextBlockChange={onNextBlockChange}
        />
      )}
    </Panel>
  );
}