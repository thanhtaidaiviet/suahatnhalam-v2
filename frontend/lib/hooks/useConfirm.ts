import { useState } from 'react';

export function useConfirm() {
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: (() => void) | null;
    onCancel: (() => void) | null;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
    onCancel: null,
  });

  const confirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void
  ) => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      onConfirm,
      onCancel: onCancel || (() => {}),
    });
  };

  const handleConfirm = () => {
    confirmState.onConfirm?.();
    setConfirmState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleCancel = () => {
    confirmState.onCancel?.();
    setConfirmState((prev) => ({ ...prev, isOpen: false }));
  };

  return {
    ...confirmState,
    confirm,
    handleConfirm,
    handleCancel,
  };
}
