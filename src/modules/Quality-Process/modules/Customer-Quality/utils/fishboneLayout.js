import { CAUSES_PER_CATEGORY } from '../constants/eightDConstants';

/**
 * Geometry of the fishbone diagram. The CSS grid (FishboneTab.module.css reads these through CSS
 * variables) and the SVG bones/arrows (FishboneBones.jsx) both use this file, so they always line up.
 * Heights are px; horizontal positions are % of the diagram width, so the diagram stretches with the page.
 */
export const LAYOUT = Object.freeze({ rowHeight: 76, rowGap: 12, titleHeight: 34, spineHeight: 40 });

const COLUMNS = 3; // categories per half of the fish (top row / bottom row)
const COLUMN_WIDTH = 28; // % of the diagram; the remaining 16 % is the fish head
const CELL_WIDTH = 0.68; // share of a column used by the cause boxes
const BONE_FROM = 0.78; // share of a column where a bone starts (at the title) ...
const BONE_TO = 0.98; // ... and where it meets the spine, so bones lean towards the head
const SPINE_END = COLUMNS * COLUMN_WIDTH; // the spine ends where the head starts

export const BLOCK_HEIGHT = LAYOUT.titleHeight + CAUSES_PER_CATEGORY * LAYOUT.rowHeight + (CAUSES_PER_CATEGORY - 1) * LAYOUT.rowGap;
export const DIAGRAM_HEIGHT = 2 * BLOCK_HEIGHT + LAYOUT.spineHeight;
export const SPINE_Y = BLOCK_HEIGHT + LAYOUT.spineHeight / 2;
export const GRID_COLUMNS = `${COLUMN_WIDTH}% `.repeat(COLUMNS) + `${100 - SPINE_END}%`;
export const CELL_WIDTH_PERCENT = CELL_WIDTH * 100;

/** y of the middle of cause row `row` (0..2) in the top (isTop) or bottom half. */
const rowCenter = (isTop, row) =>
  (isTop ? LAYOUT.titleHeight : BLOCK_HEIGHT + LAYOUT.spineHeight) + row * (LAYOUT.rowHeight + LAYOUT.rowGap) + LAYOUT.rowHeight / 2;

/** Lines of the drawing as { x1, y1, x2, y2 }; x in %, y in px. */
export const getFishboneLines = () => {
  const bones = [];
  const arrows = [];
  for (let column = 0; column < COLUMNS; column += 1) {
    const start = column * COLUMN_WIDTH;
    const boneX1 = start + BONE_FROM * COLUMN_WIDTH;
    const boneX2 = start + BONE_TO * COLUMN_WIDTH;
    [true, false].forEach((isTop) => {
      const boneY1 = isTop ? LAYOUT.titleHeight : DIAGRAM_HEIGHT - LAYOUT.titleHeight;
      bones.push({ x1: boneX1, y1: boneY1, x2: boneX2, y2: SPINE_Y });
      for (let row = 0; row < CAUSES_PER_CATEGORY; row += 1) {
        const y = rowCenter(isTop, row);
        const boneX = boneX1 + ((boneX2 - boneX1) * (y - boneY1)) / (SPINE_Y - boneY1); // where the bone is at this height
        arrows.push({ x1: start + CELL_WIDTH * COLUMN_WIDTH + 0.4, y1: y, x2: boneX - 0.3, y2: y });
      }
    });
  }
  return { bones, arrows, spine: { x1: 1, y1: SPINE_Y, x2: SPINE_END, y2: SPINE_Y } };
};