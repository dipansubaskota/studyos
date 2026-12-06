
import { useState, useEffect } from "react";
import { validateStorageData } from "../lib/storageValidation";

function reportStorageError(
  key: string,
  message: string
) {
  window.dispatchEvent(
    new CustomEvent("studyos-storage-error", {
      detail: {
        key,
        message,
      },
    })
  );
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);

      if (stored === null) {
        return initialValue;
      }

      const parsed: unknown = JSON.parse(stored);

      if (!validateStorageData(key, parsed)) {
        console.warn(`Invalid stored data: ${key}`);
        return initialValue;
      }

      return parsed as T;
    } catch (error) {
      console.error(
        `Unable to read ${key}:`,
        error
      );

      return initialValue;
    }
  });

  useEffect(() => {
    let notification: number | undefined;

    function warn(message: string) {
      notification = window.setTimeout(() => {
        reportStorageError(key, message);
      }, 0);
    }

    try {
      const existing = localStorage.getItem(key);

      if (existing !== null) {
        let validExistingData = false;

        try {
          const parsed: unknown =
            JSON.parse(existing);

          validExistingData =
            validateStorageData(key, parsed);
        } catch {
          validExistingData = false;
        }

        if (!validExistingData) {
          console.warn(
            `Protected corrupted storage: ${key}`
          );

          warn(
            "Stored data could not be read safely. " +
            "The original data has been preserved. " +
            "Export a backup before attempting recovery."
          );

          return () => {
            window.clearTimeout(notification);
          };
        }
      }

      if (!validateStorageData(key, value)) {
        throw new Error("Invalid storage data.");
      }

      const serialized = JSON.stringify(value);

      if (existing !== serialized) {
        localStorage.setItem(key, serialized);
      }
    } catch (error) {
      console.error(
        `Unable to save ${key}:`,
        error
      );

      warn(
        "StudyOS was unable to save your data. " +
        "Your latest changes may not persist."
      );
    }

    return () => {
      window.clearTimeout(notification);
    };
  }, [key, value]);

  return [value, setValue] as const;
}
