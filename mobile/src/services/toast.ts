export interface ToastMessage {
  id: number;
  text: string;
  tone: 'love' | 'info' | 'error';
}

type Listener = (toast: ToastMessage) => void;
let listener: Listener | null = null;
let nextId = 1;

export function onToast(next: Listener): () => void {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}

export function toast(text: string, tone: ToastMessage['tone'] = 'info'): void {
  listener?.({ id: nextId++, text, tone });
}
