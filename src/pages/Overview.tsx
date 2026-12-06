
import {
  Clock,
  ClipboardList,
  CheckCircle2,
  Flame,
  Plus,
  Timer,
} from 'lucide-react'

import type { Assignment } from '../types/assignment'
import type { useFocusTimer } from '../hooks/useFocusTimer'

import {
  getTotalStudyMinutes,
  formatStudyTime,
  getWeeklyActivity,
  getStudyStreak,
} from '../lib/analytics'

type OverviewProps = {
  darkMode: boolean
  setActivePage: (page: string) => void
  assignments: Assignment[]
  timer: ReturnType<typeof useFocusTimer>
}

export default function Overview({
  darkMode,
  setActivePage,
  assignments,
  timer,
}: OverviewProps) {
  const pending = assignments.filter(task => !task.completed)
  const completed = assignments.filter(task => task.completed)

  const totalMinutes = getTotalStudyMinutes(timer.sessions)
  const streak = getStudyStreak(timer.sessions)
  const weeklyActivity = getWeeklyActivity(timer.sessions)

  const maxMinutes = Math.max(
    1,
    ...weeklyActivity.map(day => day.minutes)
  )

  const upcoming = [...pending]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5)

  const minutes = Math.floor(timer.secondsLeft / 60)
  const seconds = timer.secondsLeft % 60

  const timeDisplay =
    `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const stats = [
    {
      label: 'Study time',
      value: formatStudyTime(totalMinutes),
      icon: Clock,
    },
    {
      label: 'Pending tasks',
      value: pending.length,
      icon: ClipboardList,
    },
    {
      label: 'Completed tasks',
      value: completed.length,
      icon: CheckCircle2,
    },
    {
      label: 'Study streak',
      value: `${streak} ${streak === 1 ? 'day' : 'days'}`,
      icon: Flame,
    },
  ]

  const cardStyle = darkMode
    ? 'border-zinc-800 bg-zinc-900/50'
    : 'border-zinc-200 bg-white'

  return (
    <div className="mt-8 space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className={`rounded-xl border p-5 ${cardStyle}`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-500">{label}</p>
              <Icon size={19} className="text-indigo-500" />
            </div>

            <h2 className="mt-4 text-3xl font-bold">
              {value}
            </h2>

            <p className="mt-2 text-xs text-zinc-500">
              Your academic progress
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section
          className={`rounded-xl border p-6 xl:col-span-2 ${cardStyle}`}
        >
          <h2 className="text-lg font-semibold">
            Weekly study activity
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            {formatStudyTime(
              weeklyActivity.reduce(
                (total, day) => total + day.minutes,
                0
              )
            )} studied this week
          </p>

          <div className="mt-8 flex h-44 items-end justify-around gap-3">
            {weeklyActivity.map(day => (
              <div
                key={day.day}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs text-zinc-500">
                  {day.minutes > 0 ? `${day.minutes}m` : ''}
                </span>

                <div
                  title={`${day.day}: ${day.minutes} minutes`}
                  className={`w-full rounded-t-md transition-all duration-500 ${
                    day.minutes > 0
                      ? 'bg-indigo-500'
                      : 'bg-indigo-500/20'
                  }`}
                  style={{
                    height: `${Math.max(
                      4,
                      (day.minutes / maxMinutes) * 130
                    )}px`,
                  }}
                />

                <span className="text-xs text-zinc-500">
                  {day.day}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section
          className={`rounded-xl border p-6 ${cardStyle}`}
        >
          <div className="flex items-center gap-2">
            <Timer size={20} className="text-indigo-500" />
            <h2 className="font-semibold">Focus session</h2>
          </div>

          <div className="my-6 flex justify-center">
            <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-indigo-500">
              <span className="text-3xl font-bold tabular-nums">
                {timeDisplay}
              </span>

              <span className="mt-1 text-xs text-zinc-500">
                {timer.running ? 'Running' : 'Not running'}
              </span>
            </div>
          </div>

          <button
            onClick={() => setActivePage('Focus Timer')}
            className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Open focus timer
          </button>
        </section>
      </div>

      <section className={`rounded-xl border p-6 ${cardStyle}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">
            Upcoming assignments
          </h2>

          <button
            onClick={() => setActivePage('Assignments')}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500"
          >
            <Plus size={16} />
            New assignment
          </button>
        </div>

        {upcoming.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <ClipboardList
              size={40}
              className="mb-4 text-zinc-500"
            />

            <h3 className="font-medium">
              No pending assignments
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              You're all caught up!
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {upcoming.map(task => (
              <div
                key={task.id}
                className="flex flex-wrap items-center gap-4 rounded-lg border border-zinc-500/20 p-4"
              >
                <ClipboardList
                  size={20}
                  className="text-indigo-500"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="break-words font-medium">
                    {task.title}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500">
                    {task.subject} · Due {task.dueDate}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs ${
                    task.priority === 'High'
                      ? 'bg-red-500/10 text-red-500'
                      : task.priority === 'Medium'
                        ? 'bg-amber-500/10 text-amber-500'
                        : 'bg-emerald-500/10 text-emerald-500'
                  }`}
                >
                  {task.priority}
                </span>
              </div>
            ))}

            <button
              onClick={() => setActivePage('Assignments')}
              className="mt-2 text-sm font-medium text-indigo-500 hover:underline"
            >
              View all assignments
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
