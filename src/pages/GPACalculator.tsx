
import { useState } from 'react'
import {
  GraduationCap,
  Plus,
  Trash2,
  Settings,
  BookOpen,
  Calculator,
  Award,
} from 'lucide-react'

import { useLocalStorage } from '../hooks/useLocalStorage'

import {
  defaultGradeScale,
  calculateGPA,
  calculateCGPA,
} from '../lib/gpa'

import type {
  Semester,
  GradeScale,
  Course,
} from '../types/gpa'

type GPAProps = {
  darkMode: boolean
}

export default function GPACalculator({
  darkMode,
}: GPAProps) {
  const [semesters, setSemesters] =
    useLocalStorage<Semester[]>('studyos-semesters', [
      {
        id: 'semester-1',
        name: 'Semester 1',
        courses: [],
      },
    ])

  const [gradeScale, setGradeScale] =
    useLocalStorage<GradeScale>(
      'studyos-grade-scale',
      defaultGradeScale
    )

  const [selectedId, setSelectedId] = useState(
    semesters[0]?.id || ''
  )

  const [showSettings, setShowSettings] = useState(false)
  const [courseName, setCourseName] = useState('')
  const [credits, setCredits] = useState(3)
  const [grade, setGrade] = useState('A')

  const selected = semesters.find(
    semester => semester.id === selectedId
  )

  const semesterResult = calculateGPA(
    selected?.courses || [],
    gradeScale
  )

  const cumulative = calculateCGPA(
    semesters,
    gradeScale
  )

  const cardStyle = darkMode
    ? 'border-zinc-800 bg-zinc-900/50'
    : 'border-zinc-200 bg-white'

  const inputStyle = darkMode
    ? 'border-zinc-800 bg-zinc-950'
    : 'border-zinc-200 bg-white'

  function addSemester() {
    const semester: Semester = {
      id: crypto.randomUUID(),
      name: `Semester ${semesters.length + 1}`,
      courses: [],
    }

    setSemesters(previous => [...previous, semester])
    setSelectedId(semester.id)
  }

  function deleteSemester() {
    if (!selected || semesters.length <= 1) return

    if (!window.confirm('Delete this semester and its courses?')) {
      return
    }

    const remaining = semesters.filter(
      semester => semester.id !== selectedId
    )

    setSemesters(remaining)
    setSelectedId(remaining[0]?.id || '')
  }

  function addCourse() {
    if (
      !selected ||
      !courseName.trim() ||
      !Number.isFinite(credits) ||
      credits <= 0
    ) return

    const course: Course = {
      id: crypto.randomUUID(),
      name: courseName.trim(),
      credits,
      grade,
    }

    setSemesters(previous =>
      previous.map(semester =>
        semester.id === selectedId
          ? {
              ...semester,
              courses: [...semester.courses, course],
            }
          : semester
      )
    )

    setCourseName('')
    setCredits(3)
    setGrade('A')
  }

  function updateCourse(
    id: string,
    changes: Partial<Course>
  ) {
    setSemesters(previous =>
      previous.map(semester =>
        semester.id === selectedId
          ? {
              ...semester,
              courses: semester.courses.map(course =>
                course.id === id
                  ? { ...course, ...changes }
                  : course
              ),
            }
          : semester
      )
    )
  }

  function deleteCourse(id: string) {
    setSemesters(previous =>
      previous.map(semester =>
        semester.id === selectedId
          ? {
              ...semester,
              courses: semester.courses.filter(
                course => course.id !== id
              ),
            }
          : semester
      )
    )
  }

  const stats = [
    {
      label: 'Semester GPA',
      value: semesterResult.gpa.toFixed(2),
      icon: GraduationCap,
    },
    {
      label: 'Cumulative GPA',
      value: cumulative.gpa.toFixed(2),
      icon: Award,
    },
    {
      label: 'Semester credits',
      value: semesterResult.totalCredits,
      icon: BookOpen,
    },
    {
      label: 'Total credits',
      value: cumulative.totalCredits,
      icon: Calculator,
    },
  ]

  return (
    <div className="mt-8 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className={`rounded-xl border p-5 ${cardStyle}`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-500">
                {label}
              </p>

              <Icon size={20} className="text-indigo-500" />
            </div>

            <h2 className="mt-4 text-3xl font-bold">
              {value}
            </h2>
          </div>
        ))}
      </div>

      <section className={`rounded-xl border p-6 ${cardStyle}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">
            Your semesters
          </h2>

          <div className="flex gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              aria-label="Grading scale settings"
              className="rounded-lg border border-zinc-500/20 p-3 hover:bg-zinc-500/10"
            >
              <Settings size={18} />
            </button>

            <button
              onClick={addSemester}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm text-white hover:bg-indigo-500"
            >
              <Plus size={17} />
              Add semester
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {semesters.map(semester => (
            <button
              key={semester.id}
              onClick={() => setSelectedId(semester.id)}
              className={`rounded-lg px-4 py-2 text-sm ${
                selectedId === semester.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-500/10 text-zinc-500'
              }`}
            >
              {semester.name}
            </button>
          ))}
        </div>

        {showSettings && (
          <div className="mt-6 border-t border-zinc-500/20 pt-6">
            <h3 className="font-semibold">
              Customize grading scale
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              Match the grade points used by your university.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Object.entries(gradeScale).map(
                ([letter, points]) => (
                  <label
                    key={letter}
                    className="flex items-center gap-3"
                  >
                    <span className="w-8 text-sm font-medium">
                      {letter}
                    </span>

                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.1}
                      value={points}
                      onChange={event => {
                        const value = Number(event.target.value)

                        if (
                          Number.isFinite(value) &&
                          value >= 0 &&
                          value <= 10
                        ) {
                          setGradeScale(previous => ({
                            ...previous,
                            [letter]: value,
                          }))
                        }
                      }}
                      className={`w-full rounded-lg border p-2 text-sm ${inputStyle}`}
                    />
                  </label>
                )
              )}
            </div>

            <button
              onClick={() => setGradeScale(defaultGradeScale)}
              className="mt-4 text-sm text-indigo-500 hover:underline"
            >
              Restore default scale
            </button>
          </div>
        )}
      </section>

      {selected && (
        <section className={`rounded-xl border p-6 ${cardStyle}`}>
          <div className="flex items-center justify-between gap-3">
            <input
              aria-label="Semester name"
              value={selected.name}
              onChange={event =>
                setSemesters(previous =>
                  previous.map(semester =>
                    semester.id === selectedId
                      ? {
                          ...semester,
                          name: event.target.value,
                        }
                      : semester
                  )
                )
              }
              className="min-w-0 flex-1 bg-transparent text-xl font-semibold outline-none"
            />

            <button
              onClick={deleteSemester}
              disabled={semesters.length <= 1}
              aria-label="Delete semester"
              className="rounded-lg p-2 text-red-500 disabled:opacity-30"
            >
              <Trash2 size={19} />
            </button>
          </div>

          <form
            onSubmit={event => {
              event.preventDefault()
              addCourse()
            }}
            className="mt-6 grid gap-3 md:grid-cols-4"
          >
            <input
              required
              value={courseName}
              onChange={event =>
                setCourseName(event.target.value)
              }
              placeholder="Course name"
              className={`rounded-lg border p-3 text-sm outline-none focus:border-indigo-500 ${inputStyle}`}
            />

            <input
              required
              type="number"
              min={0.5}
              max={30}
              step={0.5}
              value={credits}
              onChange={event =>
                setCredits(Number(event.target.value))
              }
              aria-label="Credit hours"
              className={`rounded-lg border p-3 text-sm ${inputStyle}`}
            />

            <select
              value={grade}
              aria-label="Course grade"
              onChange={event => setGrade(event.target.value)}
              className={`rounded-lg border p-3 text-sm ${inputStyle}`}
            >
              {Object.keys(gradeScale).map(letter => (
                <option key={letter} value={letter}>
                  {letter}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 p-3 text-sm text-white hover:bg-indigo-500"
            >
              <Plus size={17} />
              Add course
            </button>
          </form>

          {selected.courses.length === 0 ? (
            <div className="flex flex-col items-center py-12">
              <GraduationCap
                size={42}
                className="mb-3 text-indigo-500"
              />

              <p className="font-medium">No courses added</p>

              <p className="mt-2 text-sm text-zinc-500">
                Add your subjects to calculate your GPA.
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-500/20 text-zinc-500">
                  <tr>
                    <th className="p-3">Course</th>
                    <th className="p-3">Credits</th>
                    <th className="p-3">Grade</th>
                    <th className="p-3">Points</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {selected.courses.map(course => (
                    <tr
                      key={course.id}
                      className="border-b border-zinc-500/10"
                    >
                      <td className="p-3">
                        <input
                          aria-label="Course name"
                          value={course.name}
                          onChange={event =>
                            updateCourse(course.id, {
                              name: event.target.value,
                            })
                          }
                          className="w-32 bg-transparent outline-none"
                        />
                      </td>

                      <td className="p-3">
                        <input
                          type="number"
                          min={0.5}
                          max={30}
                          step={0.5}
                          value={course.credits}
                          onChange={event => {
                            const value = Number(event.target.value)

                            if (value > 0 && value <= 30) {
                              updateCourse(course.id, {
                                credits: value,
                              })
                            }
                          }}
                          className={`w-16 rounded-lg border p-2 ${inputStyle}`}
                        />
                      </td>

                      <td className="p-3">
                        <select
                          value={course.grade}
                          onChange={event =>
                            updateCourse(course.id, {
                              grade: event.target.value,
                            })
                          }
                          className={`rounded-lg border p-2 ${inputStyle}`}
                        >
                          {Object.keys(gradeScale).map(letter => (
                            <option key={letter} value={letter}>
                              {letter}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="p-3 font-medium text-indigo-500">
                        {(
                          course.credits *
                          (gradeScale[course.grade] ?? 0)
                        ).toFixed(2)}
                      </td>

                      <td className="p-3">
                        <button
                          aria-label="Delete course"
                          onClick={() => deleteCourse(course.id)}
                          className="text-red-500"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section className={`rounded-xl border p-6 ${cardStyle}`}>
        <h2 className="text-lg font-semibold">
          Academic performance
        </h2>

        <div className="mt-5 space-y-5">
          {semesters.map(semester => {
            const result = calculateGPA(
              semester.courses,
              gradeScale
            )

            const maximum = Math.max(
              1,
              ...Object.values(gradeScale)
            )

            return (
              <div key={semester.id}>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span>{semester.name}</span>

                  <span className="font-semibold text-indigo-500">
                    {result.gpa.toFixed(2)}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-zinc-500/10">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        (result.gpa / maximum) * 100
                      )}%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-zinc-500">
                  {semester.courses.length} courses ·{' '}
                  {result.totalCredits} credits
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <p className="text-xs text-zinc-500">
        GPA results are estimates based on your configured
        grading scale. Verify your official university results.
      </p>
    </div>
  )
}
