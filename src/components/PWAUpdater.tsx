import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { RefreshCw, CheckCircle2, X } from "lucide-react";

interface PWAUpdaterProps {
  darkMode: boolean;
}

export default function PWAUpdater({ darkMode }: PWAUpdaterProps) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      window.setInterval(
        () => {
          if (navigator.onLine && !registration.installing) {
            registration.update().catch(console.error);
          }
        },
        60 * 60 * 1000,
      );
    },

    onRegisterError(error) {
      console.error("StudyOS service worker registration failed:", error);
    },
  });

  function dismiss() {
    setOfflineReady(false);
    setNeedRefresh(false);
    setError("");
  }

  async function handleUpdate() {
    const confirmed = window.confirm(
      "StudyOS will reload to apply the update. Make sure you have saved your work and finished any active focus session.",
    );

    if (!confirmed) return;

    setUpdating(true);
    setError("");

    try {
      await updateServiceWorker(true);
    } catch {
      setError("Update failed. Please try again.");
      setUpdating(false);
    }
  }

  if (!offlineReady && !needRefresh) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[90] max-w-sm sm:left-auto">
      <section
        role="status"
        className={`rounded-2xl border p-5 shadow-2xl ${
          darkMode
            ? "border-zinc-800 bg-zinc-900 text-white"
            : "border-zinc-200 bg-white text-zinc-900"
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3">
            {needRefresh ? (
              <RefreshCw size={22} className="text-indigo-500" />
            ) : (
              <CheckCircle2 size={22} className="text-emerald-500" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-semibold">
              {needRefresh
                ? "StudyOS update available"
                : "Ready to work offline"}
            </h3>

            <p className="mt-1 text-sm text-zinc-500">
              {needRefresh
                ? "A new version of StudyOS is ready to install."
                : "You can now access StudyOS without an internet connection."}
            </p>
          </div>

          <button
            type="button"
            disabled={updating}
            onClick={dismiss}
            aria-label="Dismiss update notification"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-500/10"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-500">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-3">
          {needRefresh ? (
            <>
              <button
                type="button"
                disabled={updating}
                onClick={dismiss}
                className="rounded-lg px-4 py-2 text-sm text-zinc-500 hover:bg-zinc-500/10"
              >
                Later
              </button>

              <button
                type="button"
                disabled={updating}
                onClick={() => void handleUpdate()}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={
                    updating ? "animate-spin motion-reduce:animate-none" : ""
                  }
                />

                {updating ? "Updating..." : "Update now"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Awesome!
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
