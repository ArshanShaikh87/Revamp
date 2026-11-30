import React from 'react';
import Modal from './Modal';
import Button from './Button';

/** Replaces confirm() / jquery-ui dialogs / "incomplete remarks" popups. tone: primary | danger | success */
export default function ConfirmDialog({
  isOpen,
  title = 'Confirm',
  message,
  children,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  tone = 'primary',
  loading = false,
  hideCancel = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      size="sm"
      footerActions={
        <>
          {!hideCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={loading}>
              {cancelText}
            </Button>
          )}
          <Button variant={tone} onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </>
      }
    >
      {message}
      {children}
    </Modal>
  );
}
