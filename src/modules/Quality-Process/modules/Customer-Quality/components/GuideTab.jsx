import React from 'react';
import { Panel } from '../../../components/ui';
import { GUIDE_PDF_URL } from '../constants/customerQualityConstants';
import styles from './CustomerQualityTabs.module.css';

/** Tab "Guide" (legacy #guide): the DMS complaint 8D SOP pdf. */
export default function GuideTab() {
  return (
    <Panel title="Guide">
      <iframe className={styles.guideFrame} src={GUIDE_PDF_URL} title="SOP DMS Complaint 8D analysis" />
    </Panel>
  );
}