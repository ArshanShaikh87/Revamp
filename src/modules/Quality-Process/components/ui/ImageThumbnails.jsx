import React, { useState } from 'react';
import { X } from 'lucide-react';
import Modal from './Modal';
import styles from './ImageThumbnails.module.css';

/** Small square previews of attached images. Click opens the full image, hover shows a remove icon. */
export default function ImageThumbnails({ images, onRemove, readOnly = false }) {
  const [openIndex, setOpenIndex] = useState(null);
  if (images.length === 0) return null;

  return (
    <>
      <ul className={styles.list}>
        {images.map((src, index) => (
          <li key={`${index}-${src.length}`} className={styles.item}>
            <button type="button" className={styles.thumb} onClick={() => setOpenIndex(index)} aria-label={`Open image ${index + 1}`}>
              <img src={src} alt={`Attachment ${index + 1}`} />
            </button>
            {!readOnly && (
              <button type="button" className={styles.remove} onClick={() => onRemove(index)} aria-label={`Remove image ${index + 1}`}>
                <X size={12} />
              </button>
            )}
          </li>
        ))}
      </ul>

      <Modal isOpen={openIndex !== null} onClose={() => setOpenIndex(null)} title={`Image ${(openIndex ?? 0) + 1} of ${images.length}`} size="lg">
        <img className={styles.preview} src={images[openIndex]} alt={`Attachment ${(openIndex ?? 0) + 1}`} />
      </Modal>
    </>
  );
}