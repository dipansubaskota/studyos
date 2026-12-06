import { validateStorageData } from "./storageValidation";

export const STORAGE_KEYS = [
  "studyos-theme",
  "studyos-assignments",
  "studyos-timer-settings",
  "studyos-sessions",
  "studyos-notes",
  "studyos-events",
  "studyos-semesters",
  "studyos-grade-scale",
  "studyos-profile",
] as const;

type StorageKey = (typeof STORAGE_KEYS)[number];

interface StudyOSBackup {
  app: "StudyOS";
  version: number;
  exportedAt: string;
  data: Partial<Record<StorageKey, string>>;
}

const MAX_BACKUP_SIZE = 20 * 1024 * 1024;

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Create a backup
export function createBackup(): StudyOSBackup {
  const data: StudyOSBackup["data"] = {};

  for (const key of STORAGE_KEYS) {
    const value = localStorage.getItem(key);

    if (value !== null) {
      data[key] = value;
    }
  }

  return {
    app: "StudyOS",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

// Download a backup
export function downloadBackup() {
  const backup = createBackup();

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `studyos-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Restore a backup safely
export async function restoreBackup(file: File) {
  if (file.size === 0) {
    throw new Error("The backup file is empty.");
  }

  if (file.size > MAX_BACKUP_SIZE) {
    throw new Error("Backup exceeds the 20 MB limit.");
  }

  let backup: unknown;

  try {
    backup = JSON.parse(await file.text());
  } catch {
    throw new Error("The backup is not valid JSON.");
  }

  if (
    !isObject(backup) ||
    backup.app !== "StudyOS" ||
    backup.version !== 1 ||
    !isObject(backup.data)
  ) {
    throw new Error(
      "Invalid or unsupported StudyOS backup."
    );
  }

  const entries: [StorageKey, string][] = [];

  // Validate every entry before changing storage
  for (const [key, value] of Object.entries(backup.data)) {
    if (!STORAGE_KEYS.includes(key as StorageKey)) {
      throw new Error(`Unsupported storage key: ${key}`);
    }

    if (typeof value !== "string") {
      throw new Error(`Invalid data for ${key}.`);
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(value);
    } catch {
      throw new Error(`Corrupted JSON in ${key}.`);
    }

    if (!validateStorageData(key, parsed)) {
      throw new Error(`Invalid data structure in ${key}.`);
    }

    entries.push([key as StorageKey, value]);
  }

  if (entries.length === 0) {
    throw new Error(
      "This backup contains no StudyOS data."
    );
  }

  // Preserve existing values before restoring
  const previous = createBackup();
  const changedKeys: StorageKey[] = [];

  try {
    for (const [key, value] of entries) {
      localStorage.setItem(key, value);
      changedKeys.push(key);
    }
  } catch (error) {
    let rollbackFailed = false;

    for (const key of changedKeys.reverse()) {
      try {
        const oldValue = previous.data[key];

        if (oldValue === undefined) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, oldValue);
        }
      } catch (rollbackError) {
        rollbackFailed = true;
        console.error("Rollback failed:", rollbackError);
      }
    }

    console.error("Backup restoration failed:", error);

    if (rollbackFailed) {
      throw new Error(
        "Restore failed and some data could not be recovered."
      );
    }

    throw new Error(
      "Restore failed. Previous data was preserved."
    );
  }
}

// Calculate storage usage
export function getStorageUsage() {
  return STORAGE_KEYS.reduce((total, key) => {
    const value = localStorage.getItem(key);

    return (
      total +
      (value === null
        ? 0
        : new Blob([key, value]).size)
    );
  }, 0);
}

// Format storage size
export function formatStorageSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// Clear only StudyOS data
export function resetWorkspace() {
  for (const key of STORAGE_KEYS) {
    localStorage.removeItem(key);
  }
}