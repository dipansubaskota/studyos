import { useState, useEffect } from "react";
import { validateStorageData } from "../lib/storageValidation";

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
      console.error(`Unable to read ${key}:`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      if (!validateStorageData(key, value)) {
        throw new Error("Invalid storage data.");
      }

      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Unable to save ${key}:`, error);

      window.dispatchEvent(
        new CustomEvent("studyos-storage-error", {
          detail: {
            key,
            message: "StudyOS was unable to save your data.",
          },
        })
      );
    }
  }, [key, value]);

  return [value, setValue] as const;
}