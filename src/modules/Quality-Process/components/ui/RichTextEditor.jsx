import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import ImageThumbnails from './ImageThumbnails';
import { checkImageFile, readAsDataUrl } from './richTextImage';
import styles from './RichTextEditor.module.css';

/** Same toolbar as the legacy editor (quill_editor.js). */
const TOOLBAR = [
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote', 'code-block'],
  [{ header: 1 }, { header: 2 }],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ script: 'sub' }, { script: 'super' }],
  [{ indent: '-1' }, { indent: '+1' }],
  [{ direction: 'rtl' }],
  [{ size: ['small', false, 'large', 'huge'] }],
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  [{ color: [] }, { background: [] }],
  [{ font: [] }],
  [{ align: [] }],
  ['clean'],
  ['image'],
];

/** Text formats the editor keeps; "image" is left out on purpose, images are attachments shown above the editor. */
const FORMATS = ['bold', 'italic', 'underline', 'strike', 'blockquote', 'code-block', 'header', 'list', 'script', 'indent', 'direction', 'size', 'color', 'background', 'font', 'align'];

/**
 * Rich text editor (Quill). The image button, drag-and-drop and paste accept only the files allowed by imageRules
 * and do not put the image in the text: it becomes a small thumbnail above the editor (images, onAddImages, onRemoveImage).
 * imageRules: { acceptedTypes: ['image/png', ...], maxBytes } - pass a constant (a new object recreates the editor).
 * images: data URLs. onAddImages(dataUrls) / onRemoveImage(index) let the parent keep that list.
 */
export default function RichTextEditor({ value, onChange, images = [], onAddImages, onRemoveImage, imageRules, readOnly = false, placeholder }) {
  const [imageError, setImageError] = useState('');
  const latest = useRef({ onAddImages, readOnly });

  useEffect(() => {
    latest.current = { onAddImages, readOnly };
  });

  // Quill reads its modules only when it is created, so they are built once per imageRules.
  const modules = useMemo(() => {
    const addFiles = async (files) => {
      if (latest.current.readOnly) return;
      setImageError('');
      const dataUrls = [];
      for (const file of files) {
        const problem = checkImageFile(file, imageRules);
        if (problem) {
          setImageError(problem);
          continue;
        }
        try {
          dataUrls.push(await readAsDataUrl(file));
        } catch {
          setImageError(`Could not read "${file.name}". Please try again.`);
        }
      }
      if (dataUrls.length > 0) latest.current.onAddImages(dataUrls);
    };

    const pickImage = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = imageRules.acceptedTypes.join(',');
      input.multiple = true;
      input.onchange = () => addFiles([...input.files]);
      input.click();
    };

    return {
      toolbar: { container: TOOLBAR, handlers: { image: pickImage } },
      uploader: { mimetypes: imageRules.acceptedTypes, handler: (range, files) => addFiles([...files]) }, // drop / paste: other file types are ignored
    };
  }, [imageRules]);

  return (
    <div className={styles.editor}>
      <ImageThumbnails images={images} onRemove={onRemoveImage} readOnly={readOnly} />
      <ReactQuill theme="snow" value={value} onChange={onChange} modules={modules} formats={FORMATS} readOnly={readOnly} placeholder={placeholder} />
      {imageError && <p className={styles.error} role="alert">{imageError}</p>}
    </div>
  );
}