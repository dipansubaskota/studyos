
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

function isNumber(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

function isPositiveNumber(value: unknown): boolean {
  return isNumber(value) && value > 0;
}

function isNonNegativeNumber(value: unknown): boolean {
  return isNumber(value) && value >= 0;
}

function isBoolean(value: unknown): boolean {
  return typeof value === "boolean";
}

function isDate(value: unknown): boolean {
  return (
    isString(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

function isDateKey(value: unknown): boolean {
  if (
    !isString(value) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isOneOf(
  value: unknown,
  allowed: string[]
): boolean {
  return isString(value) && allowed.includes(value);
}

function isArrayOf(
  value: unknown,
  validator: (item: unknown) => boolean
): boolean {
  return (
    Array.isArray(value) &&
    value.every(validator)
  );
}

function validateProfile(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.name) &&
    isString(value.college) &&
    isString(value.program) &&
    isString(value.semester) &&
    isString(value.bio)
  );
}

function validateAssignment(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.subject) &&
    isDateKey(value.dueDate) &&
    isOneOf(value.priority, [
      "Low",
      "Medium",
      "High",
    ]) &&
    isBoolean(value.completed) &&
    isDate(value.createdAt)
  );
}

function validateNote(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.content) &&
    isString(value.subject) &&
    isBoolean(value.pinned) &&
    isDate(value.createdAt) &&
    isDate(value.updatedAt)
  );
}

function validateEvent(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isDateKey(value.date) &&
    isOneOf(value.category, [
      "Exam",
      "Study",
      "Class",
      "Personal",
      "Other",
    ]) &&
    isString(value.description) &&
    isDate(value.createdAt)
  );
}

function validateCourse(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isNonNegativeNumber(value.credits) &&
    isString(value.grade)
  );
}

function validateSemester(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isArrayOf(value.courses, validateCourse)
  );
}

function validateGradeScale(value: unknown): boolean {
  return (
    isObject(value) &&
    Object.keys(value).length > 0 &&
    Object.entries(value).every(
      ([grade, points]) =>
        grade.trim().length > 0 &&
        isNonNegativeNumber(points)
    )
  );
}

function validateSession(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.id) &&
    isPositiveNumber(value.duration) &&
    isDate(value.completedAt)
  );
}

function isDuration(
  value: unknown,
  maximum: number
): boolean {
  return (
    isNumber(value) &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= maximum
  );
}

function validateTimerSettings(
  value: unknown
): boolean {
  return (
    isObject(value) &&
    isDuration(value.focus, 180) &&
    isDuration(value.shortBreak, 60) &&
    isDuration(value.longBreak, 60)
  );
}

export function validateStorageData(
  key: string,
  value: unknown
): boolean {
  switch (key) {
    case "studyos-theme":
      return isBoolean(value);

    case "studyos-profile":
      return validateProfile(value);

    case "studyos-assignments":
      return isArrayOf(value, validateAssignment);

    case "studyos-timer-settings":
      return validateTimerSettings(value);

    case "studyos-sessions":
      return isArrayOf(value, validateSession);

    case "studyos-notes":
      return isArrayOf(value, validateNote);

    case "studyos-events":
      return isArrayOf(value, validateEvent);

    case "studyos-semesters":
      return isArrayOf(value, validateSemester);

    case "studyos-grade-scale":
      return validateGradeScale(value);

    default:
      return false;
  }
}
