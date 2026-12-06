import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

import type { ToastMessage } from "../lib/notifications";

interface ToastContainerProps {
  darkMode: boolean;
}

export default function ToastContainer({ darkMode }: ToastContainerProps) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function dismiss(id: string) {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }

  useEffect(() => {
    const timers = new Set<number>();

    function addToast(toast: ToastMessage) {
      setToasts((previous) => [...previous.slice(-3), toast]);

      if (toast.type !== "error") {
        const timer = window.setTimeout(() => {
          dismiss(toast.id);
          timers.delete(timer);
        }, 4500);

        timers.add(timer);
      }
    }

    function handleToast(event: Event) {
      const customEvent = event as CustomEvent<ToastMessage>;

      addToast(customEvent.detail);
    }

    function handleStorageError() {
      addToast({
        id: crypto.randomUUID(),
        type: "error",
        message: "Unable to save your data. Export a backup if possible.",
      });
    }

    window.addEventListener("studyos-toast", handleToast);

    window.addEventListener("studyos-storage-error", handleStorageError);

    return () => {
      window.removeEventListener("studyos-toast", handleToast);

      window.removeEventListener("studyos-storage-error", handleStorageError);

      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      {toasts.map((toast) => {
        const Icon =
          toast.type === "success"
            ? CheckCircle2
            : toast.type === "error"
              ? AlertCircle
              : Info;

        const color =
          toast.type === "success"
            ? "text-emerald-500"
            : toast.type === "error"
              ? "text-red-500"
              : "text-indigo-500";

        return (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-xl ${
              darkMode
                ? "border-zinc-800 bg-zinc-900 text-white"
                : "border-zinc-200 bg-white text-zinc-900"
            }`}
          >
            <Icon size={22} className={`shrink-0 ${color}`} />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {toast.type === "success"
                  ? "Success"
                  : toast.type === "error"
                    ? "Something went wrong"
                    : "StudyOS"}
              </p>

              <p className="mt-1 break-words text-sm text-zinc-500">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-zinc-500 hover:bg-zinc-500/10"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
