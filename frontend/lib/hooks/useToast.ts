import { useCallback, useEffect, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

const toastStore: {
  toasts: Toast[];
  listeners: ((toasts: Toast[]) => void)[];
} = {
  toasts: [],
  listeners: [],
};

function emit() {
  for (const listener of toastStore.listeners) listener(toastStore.toasts);
}

function subscribe(listener: (toasts: Toast[]) => void) {
  toastStore.listeners.push(listener);
  listener(toastStore.toasts);
  return () => {
    toastStore.listeners = toastStore.listeners.filter((l) => l !== listener);
  };
}

function randomId() {
  // non-crypto id is fine for UI toasts
  return Math.random().toString(36).slice(2, 11);
}

function addToastToStore(message: string, type: ToastType, duration: number) {
  const id = randomId();
  const newToast: Toast = { id, message, type, duration };
  toastStore.toasts = [...toastStore.toasts, newToast];
  emit();

  if (duration > 0) {
    window.setTimeout(() => {
      removeToastFromStore(id);
    }, duration);
  }

  return id;
}

function removeToastFromStore(id: string) {
  toastStore.toasts = toastStore.toasts.filter((t) => t.id !== id);
  emit();
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>(toastStore.toasts);

  useEffect(() => {
    return subscribe(setToasts);
  }, []);

  const addToast = useCallback(
    (message: string, type: ToastType = 'info', duration = 3000) => {
      if (typeof window === 'undefined') return '';
      return addToastToStore(message, type, duration);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    if (typeof window === 'undefined') return;
    removeToastFromStore(id);
  }, []);

  const success = useCallback(
    (message: string, duration?: number) =>
      addToast(message, 'success', duration),
    [addToast]
  );

  const error = useCallback(
    (message: string, duration?: number) =>
      addToast(message, 'error', duration),
    [addToast]
  );

  const info = useCallback(
    (message: string, duration?: number) =>
      addToast(message, 'info', duration),
    [addToast]
  );

  const warning = useCallback(
    (message: string, duration?: number) =>
      addToast(message, 'warning', duration),
    [addToast]
  );

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    info,
    warning,
  };
}
