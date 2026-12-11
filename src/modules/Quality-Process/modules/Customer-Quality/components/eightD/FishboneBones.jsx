import React from 'react';
import { DIAGRAM_HEIGHT, getFishboneLines } from '../../utils/fishboneLayout';
import styles from './FishboneTab.module.css';

const { bones, arrows, spine } = getFishboneLines();
const toLine = ({ x1, y1, x2, y2 }, key, className, extra) => (
  <line key={key} className={className} x1={`${x1}%`} y1={y1} x2={`${x2}%`} y2={y2} {...extra} />
);

/** The drawing behind the boxes: the spine, one bone per column and half, and an arrow from every box to its bone. */
export default function FishboneBones() {
  return (
    <svg className={styles.bones} width="100%" height={DIAGRAM_HEIGHT} aria-hidden="true" focusable="false">
      <defs>
        <marker id="fishboneArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path className={styles.arrowHead} d="M1 1 L9 5 L1 9" />
        </marker>
      </defs>
      {bones.map((line, i) => toLine(line, `bone-${i}`, styles.bone))}
      {arrows.map((line, i) => toLine(line, `arrow-${i}`, styles.arrow, { markerEnd: 'url(#fishboneArrow)' }))}
      {toLine(spine, 'spine', styles.bone, { markerEnd: 'url(#fishboneArrow)' })}
    </svg>
  );
}