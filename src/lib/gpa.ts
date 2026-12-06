
import type {
  Course,
  Semester,
  GradeScale,
} from '../types/gpa'

export const defaultGradeScale: GradeScale = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  F: 0.0,
}

export function calculateGPA(
  courses: Course[],
  scale: GradeScale
) {
  const totalCredits = courses.reduce(
    (total, course) => total + course.credits,
    0
  )

  const totalPoints = courses.reduce(
    (total, course) =>
      total + course.credits * (scale[course.grade] ?? 0),
    0
  )

  return {
    totalCredits,
    totalPoints,
    gpa: totalCredits > 0
      ? totalPoints / totalCredits
      : 0,
  }
}

export function calculateCGPA(
  semesters: Semester[],
  scale: GradeScale
) {
  return calculateGPA(
    semesters.flatMap(semester => semester.courses),
    scale
  )
}
