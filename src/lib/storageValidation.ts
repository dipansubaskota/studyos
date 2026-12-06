type DataObject = Record<string, unknown>;

function isObject(value: unknown): value is DataObject {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isPositiveNumber(value: unknown): boolean {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
  );
}

function isDate(value: unknown): boolean {
  return (
    typeof value === "string" &&
    !Number.isNaN(Date.parse(value))
  );
}

export function validateStorageData(
  key: string,
  value: unknown
): boolean {
  switch (key) {
    case "studyos-theme":
      return typeof value === "boolean";

    case "studyos-profile":
      return isObject(value) && isString(value.name);

    case "studyos-assignments":
      return (
        Array.isArray(value) &&
        value.every(
          (item) =>
            isObject(item) &&
            isString(item.id) &&
            isString(item.title) &&
            isString(item.subject) &&
            isDate(item.dueDate) &&
            ["Low", "Medium", "High"].includes(
              String(item.priority)
            ) &&
            typeof item.completed === "boolean" &&
            isDate(item.createdAt)
        )
      );

    case "studyos-timer-settings":
      return (
        isObject(value) &&
        isPositiveNumber(value.focus) &&
        isPositiveNumber(value.shortBreak) &&
        isPositiveNumber(value.longBreak) &&
        Number(value.focus) <= 180 &&
        Number(value.shortBreak) <= 60 &&
        Number(value.longBreak) <= 60
      );

    case "studyos-sessions":
      return (
        Array.isArray(value) &&
        value.every(
          (item) =>
            isObject(item) &&
            isString(item.id) &&
            isPositiveNumber(item.duration) &&
            isDate(item.completedAt)
        )
      );

    case "studyos-notes":
    case "studyos-events":
    case "studyos-semesters":
      return (
        Array.isArray(value) &&
        value.every(isObject)
      );

    case "studyos-grade-scale":
      return (
        isObject(value) ||
        (Array.isArray(value) && value.every(isObject))
      );

    default:
      return false;
  }
}