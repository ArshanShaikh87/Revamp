import React, { useState } from 'react';
import { Button, Modal } from '../../../../components/ui';
import styles from './DmsNumberDialog.module.css';

/**
 * Shown after a report is completed (legacy alert "Your unique DMS code ..."): the DMS code the user needs in SAP.
 * It can only be left through "Open report", like the legacy flow that went on to the report page.
 */
export default function DmsNumberDialog({ isOpen, dmsNumber, onOpenReport }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(dmsNumber);
      setCopied(true);
    } catch {
      // Clipboard blocked; the code is selectable in the box.
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Report completed"
      size="sm"
      closeOnOverlay={false}
      closeOnEsc={false}
      footerActions={<Button variant="primary" onClick={onOpenReport}>Open report</Button>}
    >
      <p className={styles.intro}>Your unique DMS code to process this notification in SAP is:</p>
      <div className={styles.codeBox}>
        <span className={styles.code}>{dmsNumber}</span>
        <Button variant="outline" size="sm" onClick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
      </div>
    </Modal>
  );
}