import { useState, useRef } from "react";
import {
  User,
  Sun,
  Moon,
  Download,
  Upload,
  HardDrive,
  Trash2,
  Info,
  ShieldCheck,
  Save,
} from "lucide-react";

import type { StudentProfile } from "../types/profile";
import { notify } from "../lib/notifications";

import {
  downloadBackup,
  restoreBackup,
  getStorageUsage,
  formatStorageSize,
  resetWorkspace,
} from "../lib/backup";

interface SettingsProps {
  darkMode: boolean;
  toggleTheme: () => void;
  profile: StudentProfile;
  setProfile: (profile: StudentProfile) => void;
}

export default function Settings({
  darkMode,
  toggleTheme,
  profile,
  setProfile,
}: SettingsProps) {
  const [draft, setDraft] = useState(profile);
  const [restoring, setRestoring] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);

  const card = darkMode
    ? "border-zinc-800 bg-zinc-900/50"
    : "border-zinc-200 bg-white";

  const input = `w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
    darkMode ? "border-zinc-800 bg-zinc-950" : "border-zinc-200 bg-zinc-50"
  }`;

  const initials = (draft.name.trim() || "Student")
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  function updateField(field: keyof StudentProfile, value: string) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function saveProfile() {
    const updated = {
      ...draft,
      name: draft.name.trim() || "Student",
    };

    setProfile(updated);
    setDraft(updated);

    notify("Your profile has been updated.", "success");
  }

  function handleExport() {
    try {
      downloadBackup();

      notify("Your backup download has started.", "success");
    } catch {
      notify("Unable to export your backup.", "error");
    }
  }

  async function handleRestore(file: File) {
    const confirmed = window.confirm(
      "Restore this backup? Matching workspace data will be overwritten.",
    );

    if (!confirmed) return;

    setRestoring(true);

    try {
      await restoreBackup(file);

      notify("Backup restored. Reloading workspace...", "success");

      window.setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Unable to restore backup.",
        "error",
      );

      setRestoring(false);
    }
  }

  function handleReset() {
    const confirmation = window.prompt(
      "This deletes all StudyOS data. Type RESET to confirm.",
    );

    if (confirmation !== "RESET") return;

    try {
      resetWorkspace();
      window.location.reload();
    } catch {
      notify("Unable to completely reset the workspace.", "error");
    }
  }

  function storageSize() {
    try {
      return formatStorageSize(getStorageUsage());
    } catch {
      return "Unavailable";
    }
  }

  return (
    <div className="mt-8 max-w-4xl space-y-6">
      {/* Personal profile */}
      <section className={`rounded-2xl border p-4 sm:p-6 ${card}`}>
        <div className="mb-6 flex items-center gap-3">
          <User size={20} className="text-indigo-500" />
          <h2 className="text-lg font-semibold">Personal profile</h2>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-2xl font-bold text-white">
            {initials}
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-xl font-semibold">
              {draft.name || "Student"}
            </h3>

            <p className="text-sm text-zinc-500">
              {draft.college || "Personal workspace"}
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {(
            [
              ["name", "Display name", "Your name"],
              ["college", "College / University", "Your institution"],
              ["program", "Academic program", "e.g. Information Technology"],
              ["semester", "Semester", "e.g. Semester 1"],
            ] as const
          ).map(([field, label, placeholder]) => (
            <label key={field} className="space-y-2">
              <span className="text-sm font-medium">{label}</span>

              <input
                className={input}
                value={draft[field]}
                placeholder={placeholder}
                onChange={(event) => updateField(field, event.target.value)}
              />
            </label>
          ))}
        </div>

        <label className="mt-5 block space-y-2">
          <span className="text-sm font-medium">About me</span>

          <textarea
            className={input}
            rows={3}
            value={draft.bio}
            placeholder="Write something about yourself..."
            onChange={(event) => updateField("bio", event.target.value)}
          />
        </label>

        <button
          type="button"
          onClick={saveProfile}
          className="mt-5 flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500"
        >
          <Save size={16} />
          Save profile
        </button>
      </section>

      {/* Appearance */}
      <section className={`rounded-2xl border p-4 sm:p-6 ${card}`}>
        <h2 className="mb-2 text-lg font-semibold">Appearance</h2>

        <p className="mb-5 text-sm text-zinc-500">
          Customize your workspace theme.
        </p>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            aria-pressed={darkMode}
            onClick={() => {
              if (!darkMode) toggleTheme();
            }}
            className={`rounded-xl border-2 bg-zinc-950 p-4 text-white ${
              darkMode ? "border-indigo-500" : "border-zinc-800"
            }`}
          >
            <Moon className="mx-auto mb-3 text-indigo-400" />
            Dark mode
            <p className="mt-2 text-xs text-zinc-500">
              {darkMode ? "Active" : "Select theme"}
            </p>
          </button>

          <button
            type="button"
            aria-pressed={!darkMode}
            onClick={() => {
              if (darkMode) toggleTheme();
            }}
            className={`rounded-xl border-2 bg-white p-4 text-zinc-900 ${
              !darkMode ? "border-indigo-500" : "border-zinc-200"
            }`}
          >
            <Sun className="mx-auto mb-3 text-amber-500" />
            Light mode
            <p className="mt-2 text-xs text-zinc-500">
              {!darkMode ? "Active" : "Select theme"}
            </p>
          </button>
        </div>
      </section>

      {/* Data management */}
      <section className={`rounded-2xl border p-4 sm:p-6 ${card}`}>
        <h2 className="mb-2 text-lg font-semibold">Data management</h2>

        <p className="mb-6 text-sm text-zinc-500">
          Manage and protect your academic data.
        </p>

        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <HardDrive className="shrink-0 text-indigo-500" />

            <div className="flex-1">
              <h3 className="font-medium">Local storage</h3>

              <p className="text-sm text-zinc-500">Approximate data size</p>
            </div>

            <span className="font-semibold text-indigo-500">
              {storageSize()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Download className="shrink-0 text-indigo-500" />

            <div className="min-w-[150px] flex-1">
              <h3 className="font-medium">Export backup</h3>

              <p className="text-sm text-zinc-500">
                Download your saved workspace data.
              </p>
            </div>

            <button
              type="button"
              disabled={restoring}
              onClick={handleExport}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              Export JSON
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Upload className="shrink-0 text-indigo-500" />

            <div className="min-w-[150px] flex-1">
              <h3 className="font-medium">Restore backup</h3>

              <p className="text-sm text-zinc-500">
                Import a StudyOS backup file.
              </p>
            </div>

            <input
              ref={fileInput}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];

                event.target.value = "";

                if (file) void handleRestore(file);
              }}
            />

            <button
              type="button"
              disabled={restoring}
              onClick={() => fileInput.current?.click()}
              className="rounded-lg border border-indigo-500 px-4 py-2 text-sm text-indigo-500 disabled:opacity-50"
            >
              {restoring ? "Restoring..." : "Import JSON"}
            </button>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-emerald-500/10 p-4">
            <ShieldCheck className="shrink-0 text-emerald-500" />

            <p
              className={`text-sm ${
                darkMode ? "text-emerald-400" : "text-emerald-700"
              }`}
            >
              StudyOS stores your workspace data locally in your browser. Keep
              regular backups to prevent accidental data loss.
            </p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className={`rounded-2xl border p-4 sm:p-6 ${card}`}>
        <div className="mb-5 flex items-center gap-3">
          <Info className="text-indigo-500" />

          <h2 className="text-lg font-semibold">About StudyOS</h2>
        </div>

        <div className="space-y-4 text-sm">
          {[
            ["Application", "StudyOS"],
            ["Version", "0.1.0"],
            ["Framework", "React + TypeScript"],
            ["Storage", "Browser local storage"],
            ["Project", "Open-source (planned)"],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <span className="text-zinc-500">{label}</span>

              <span className="text-right font-medium">{value}</span>
            </div>
          ))}
        </div>

        <p className="mt-6 text-sm text-zinc-500">
          Built for students, by a student.
        </p>
      </section>

      {/* Danger zone */}
      <section className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 sm:p-6">
        <div className="mb-3 flex items-center gap-3 text-red-500">
          <Trash2 size={20} />

          <h2 className="text-lg font-semibold">Danger zone</h2>
        </div>

        <p className="mb-5 text-sm text-zinc-500">
          Permanently delete your StudyOS workspace. Export a backup before
          continuing.
        </p>

        <button
          type="button"
          disabled={restoring}
          onClick={handleReset}
          className="rounded-lg bg-red-600 px-5 py-3 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
        >
          Reset workspace
        </button>
      </section>
    </div>
  );
}
