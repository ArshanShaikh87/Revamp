import React, { useMemo, useState } from 'react';
import { Button, Panel, RichTextEditor, TextField, useToast } from '../../../../components/ui';
import { DESCRIPTION_IMAGE_RULES, PROBLEM_BREAKDOWN_FIELDS } from '../../constants/eightDConstants';
import useProblemDefinition from '../../hooks/useProblemDefinition';
import { mergeImages, parseProblemDefinition, validateBreakdown } from '../../utils/problemDefinition';
import styles from './ProblemDefinitionTab.module.css';

const IMAGE_HINT = 'Use the image button in the toolbar to attach a picture (PNG, JPG, GIF or WEBP, up to 1 MB each). Click a picture to open it.';

const renderLabel = ({ label, hint }) => (
  <>
    {label}
    {hint && <span className={styles.fieldHint}>{hint}</span>}
  </>
);

function ProblemDefinitionForm({ record, canEdit, isSaving, onSave }) {
  const saved = useMemo(() => parseProblemDefinition(record.s_problem_defination), [record]);
  const [descriptionHtml, setDescriptionHtml] = useState(saved.descriptionHtml);
  const [images, setImages] = useState(saved.images);
  const [breakdown, setBreakdown] = useState(saved.breakdown);
  const [validationError, setValidationError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setBreakdown((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const error = validateBreakdown(breakdown);
    setValidationError(error);
    if (!error) onSave({ descriptionHtml: mergeImages(descriptionHtml, images), breakdown });
  };

  return (
    <form className={styles.stack} onSubmit={handleSubmit} noValidate>
      <div>
        <RichTextEditor
          value={descriptionHtml}
          onChange={setDescriptionHtml}          images={images}
          onAddImages={(added) => setImages((current) => [...current, ...added])}
          onRemoveImage={(index) => setImages((current) => current.filter((_, position) => position !== index))}
          imageRules={DESCRIPTION_IMAGE_RULES}
          readOnly={!canEdit}
          placeholder="Description"
        />
        <p className={styles.hint}>{IMAGE_HINT}</p>
      </div>

      <div className={styles.grid}>
        {PROBLEM_BREAKDOWN_FIELDS.map((field) => (
          <TextField
            key={field.name}
            name={field.name}
            label={renderLabel(field)}
            value={breakdown[field.name]}
            onChange={handleChange}
            placeholder={field.placeholder}
            multiline={field.multiline}
            disabled={!canEdit}
            required
          />
        ))}
      </div>

      {validationError && <p className={styles.error} role="alert">{validationError}</p>}
      {!canEdit && <p className={styles.note}>This notification is not in 8D progress, so it cannot be edited.</p>}

      {canEdit && (
        <div className={styles.actions}>
          <Button type="submit" variant="primary" loading={isSaving}>Save &amp; Next</Button>
        </div>
      )}
    </form>
  );
}

/** D2 Problem Definition (legacy #2). onSaved() runs after a successful save (the page moves to D3). */
export default function ProblemDefinitionTab({ ncpNo, userId, canEdit, onSaved }) {
  const toast = useToast();
  const { record, error, isSaving, save } = useProblemDefinition({ ncpNo, userId, toast });

  const handleSave = async (data) => {
    if (await save(data)) onSaved();
  };

  return (
    <Panel title="PROBLEM DEFINITION">
      <p className={styles.tagline}>Well defined problem is half solved; be specific.</p>
      {!record && <p className={error ? styles.error : styles.note} role={error ? 'alert' : undefined}>{error || 'Loading...'}</p>}
      {record && <ProblemDefinitionForm key={record.s_ncp_no} record={record} canEdit={canEdit} isSaving={isSaving} onSave={handleSave} />}
    </Panel>
  );
}