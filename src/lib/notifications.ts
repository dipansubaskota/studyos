export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export function notify(
  message: string,
  type: ToastType = "info"
) {
  window.dispatchEvent(
    new CustomEvent<ToastMessage>("studyos-toast", {
      detail: {
        id: crypto.randomUUID(),
        message,
        type,
      },
    })
  );
}