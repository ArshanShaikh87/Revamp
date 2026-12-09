import React, { useMemo, useRef, useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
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

/**
 * Rich text editor (Quill) whose image button, drag-and-drop and paste accept only the files allowed by imageRules.
 * imageRules: { acceptedTypes: ['image/png', ...], maxBytes } - pass a constant (a new object recreates the editor).
 * The value is HTML, images are stored inside it.
 */
export default function RichTextEditor({ value, onChange, imageRules, readOnly = false, placeholder }) {
  const quillRef = useRef(null);
  const [imageError, setImageError] = useState('');

  // Quill reads its modules only when it is created, so they are built once per imageRules.
  const modules = useMemo(() => {
    const insertImages = async (files) => {
      const quill = quillRef.current?.getEditor();
      if (!quill) return;
      setImageError('');
      for (const file of files) {
        const problem = checkImageFile(file, imageRules);
        if (problem) {
          setImageError(problem);
          continue;
        }
        try {
          const dataUrl = await readAsDataUrl(file);
          const index = quill.getSelection(true)?.index ?? quill.getLength();
          quill.insertEmbed(index, 'image', dataUrl, 'user');
          quill.setSelection(index + 1);
        } catch {
          setImageError(`Could not read "${file.name}". Please try again.`);
        }
      }
    };

    const pickImage = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = imageRules.acceptedTypes.join(',');
      input.multiple = true;
      input.onchange = () => insertImages([...input.files]);
      input.click();
    };

    return {
      toolbar: { container: TOOLBAR, handlers: { image: pickImage } },
      uploader: { mimetypes: imageRules.acceptedTypes, handler: (range, files) => insertImages([...files]) }, // drop / paste: other file types are ignored
    };
  }, [imageRules]);

  return (
    <div className={styles.editor}>
      <ReactQuill ref={quillRef} theme="snow" value={value} onChange={onChange} modules={modules} readOnly={readOnly} placeholder={placeholder} />
      {imageError && <p className={styles.error} role="alert">{imageError}</p>}
    </div>
  );
}