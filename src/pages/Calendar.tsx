
import { useState } from 'react'
import { useCurrentDate } from '../hooks/useCurrentDate'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Trash2,
  ClipboardList,
  CheckCircle2,
} from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Assignment } from '../types/assignment'
import type {
  AcademicEvent,
  EventCategory,
} from '../types/event'

type CalendarProps = {
  darkMode: boolean
  assignments: Assignment[]
}

function dateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const categories: EventCategory[] = [
  'Exam',
  'Study',
  'Class',
  'Personal',
  'Other',
]

const categoryColors: Record<EventCategory, string> = {
  Exam: 'bg-red-500/10 text-red-500',
  Study: 'bg-indigo-500/10 text-indigo-500',
  Class: 'bg-blue-500/10 text-blue-500',
  Personal: 'bg-emerald-500/10 text-emerald-500',
  Other: 'bg-amber-500/10 text-amber-500',
}

export default function Calendar({
  darkMode,
  assignments,
}: CalendarProps) {
  const [events, setEvents] = useLocalStorage<AcademicEvent[]>(
    'studyos-events',
    []
  )

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date()
  )

  const [selectedDate, setSelectedDate] = useState(
    () => dateKey(new Date())
  )

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] =
    useState<EventCategory>('Study')

  const today = dateKey(useCurrentDate())

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1)
  const offset = (firstDay.getDay() + 6) % 7

  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cellCount =
    Math.ceil((offset + daysInMonth) / 7) * 7

  const calendarDays = Array.from(
    { length: cellCount },
    (_, index) => new Date(year, month, index - offset + 1)
  )

  const selectedEvents = events.filter(
    event => event.date === selectedDate
  )

  const selectedAssignments = assignments.filter(
    assignment => assignment.dueDate === selectedDate
  )

  const upcoming = [
    ...events
      .filter(event => event.date >= today)
      .map(event => ({
        id: event.id,
        title: event.title,
        date: event.date,
        category: event.category,
      })),
    ...assignments
      .filter(task => !task.completed && task.dueDate >= today)
      .map(task => ({
        id: task.id,
        title: task.title,
        date: task.dueDate,
        category: 'Assignment',
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8)

  const cardStyle = darkMode
    ? 'border-zinc-800 bg-zinc-900/50'
    : 'border-zinc-200 bg-white'

  const inputStyle = darkMode
    ? 'border-zinc-800 bg-zinc-950'
    : 'border-zinc-200 bg-white'

  function changeMonth(direction: number) {
    setCurrentMonth(new Date(year, month + direction, 1))
  }

  function goToToday() {
    setCurrentMonth(new Date())
    setSelectedDate(dateKey(new Date()))
  }

  function addEvent() {
    if (!title.trim()) return

    const event: AcademicEvent = {
      id: crypto.randomUUID(),
      title: title.trim(),
      date: selectedDate,
      category,
      description: description.trim(),
      createdAt: new Date().toISOString(),
    }

    setEvents(previous => [...previous, event])
    setTitle('')
    setDescription('')
  }

  function deleteEvent(id: string) {
    if (!window.confirm('Delete this event?')) return

    setEvents(previous =>
      previous.filter(event => event.id !== id)
    )
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <section
          className={`rounded-xl border p-4 sm:p-6 xl:col-span-2 ${cardStyle}`}
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {currentMonth.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>

            <div className="flex items-center gap-2">
              <button
                onClick={goToToday}
                className="rounded-lg border border-zinc-500/20 px-3 py-2 text-sm hover:bg-zinc-500/10"
              >
                Today
              </button>

              <button
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
                className="rounded-lg p-2 hover:bg-zinc-500/10"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                aria-label="Next month"
                onClick={() => changeMonth(1)}
                className="rounded-lg p-2 hover:bg-zinc-500/10"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
              day => (
                <div
                  key={day}
                  className="py-2 text-center text-xs font-medium text-zinc-500"
                >
                  {day}
                </div>
              )
            )}

            {calendarDays.map(date => {
              const key = dateKey(date)

              const dayEvents = events.filter(
                event => event.date === key
              )

              const dayAssignments = assignments.filter(
                task => task.dueDate === key
              )

              const count =
                dayEvents.length + dayAssignments.length

              const isSelected = key === selectedDate
              const isToday = key === today
              const isCurrentMonth = date.getMonth() === month

              return (
                <button
                  key={key}
                  aria-label={`${key}, ${count} events`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedDate(key)

                    if (!isCurrentMonth) {
                      setCurrentMonth(
                        new Date(
                          date.getFullYear(),
                          date.getMonth(),
                          1
                        )
                      )
                    }
                  }}
                  className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border p-1 sm:min-h-20 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : isToday
                        ? 'border-indigo-500 text-indigo-500'
                        : 'border-zinc-500/10 hover:bg-zinc-500/10'
                  } ${
                    !isCurrentMonth && !isSelected
                      ? 'opacity-40'
                      : ''
                  }`}
                >
                  <span className="text-sm font-medium">
                    {date.getDate()}
                  </span>

                  <div className="flex items-center gap-1">
                    {dayAssignments.some(task => !task.completed) && (
                      <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                    )}

                    {dayEvents.length > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    )}

                    {dayAssignments.some(task => task.completed) && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    )}
                  </div>

                  {count > 0 && (
                    <span className="hidden text-[10px] sm:block">
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              Assignment
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Event
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Completed
            </span>
          </div>
        </section>

        <section className={`rounded-xl border p-5 ${cardStyle}`}>
          <div className="flex items-center gap-2">
            <CalendarDays size={20} className="text-indigo-500" />
            <h2 className="font-semibold">Selected day</h2>
          </div>

          <p className="mt-2 text-sm text-zinc-500">
            {new Date(
              `${selectedDate}T00:00:00`
            ).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>

          <div className="mt-5 space-y-3">
            {selectedAssignments.length === 0 &&
              selectedEvents.length === 0 && (
                <p className="py-5 text-center text-sm text-zinc-500">
                  Nothing scheduled for this day.
                </p>
              )}

            {selectedAssignments.map(task => (
              <div
                key={task.id}
                className="rounded-lg border border-zinc-500/20 p-3"
              >
                <div className="flex items-center gap-2">
                  {task.completed ? (
                    <CheckCircle2
                      size={17}
                      className="text-emerald-500"
                    />
                  ) : (
                    <ClipboardList
                      size={17}
                      className="text-red-500"
                    />
                  )}

                  <p className="break-words text-sm font-medium">
                    {task.title}
                  </p>
                </div>

                <p className="mt-2 text-xs text-zinc-500">
                  {task.subject} · {task.priority} priority
                </p>
              </div>
            ))}

            {selectedEvents.map(event => (
              <div
                key={event.id}
                className="rounded-lg border border-zinc-500/20 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${categoryColors[event.category]}`}
                  >
                    {event.category}
                  </span>

                  <button
                    aria-label="Delete event"
                    onClick={() => deleteEvent(event.id)}
                    className="text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <h3 className="mt-2 break-words text-sm font-medium">
                  {event.title}
                </h3>

                {event.description && (
                  <p className="mt-2 break-words text-xs text-zinc-500">
                    {event.description}
                  </p>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={event => {
              event.preventDefault()
              addEvent()
            }}
            className="mt-6 space-y-3 border-t border-zinc-500/20 pt-5"
          >
            <h3 className="font-semibold">Add an event</h3>

            <input
              required
              aria-label="Event title"
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="Event title"
              className={`w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500 ${inputStyle}`}
            />

            <select
              aria-label="Event category"
              value={category}
              onChange={event =>
                setCategory(event.target.value as EventCategory)
              }
              className={`w-full rounded-lg border p-3 text-sm ${inputStyle}`}
            >
              {categories.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <textarea
              aria-label="Event description"
              value={description}
              onChange={event =>
                setDescription(event.target.value)
              }
              placeholder="Description (optional)"
              rows={3}
              className={`w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500 ${inputStyle}`}
            />

            <button
              type="submit"
              disabled={!title.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Plus size={17} />
              Add event
            </button>
          </form>
        </section>
      </div>

      <section className={`rounded-xl border p-6 ${cardStyle}`}>
        <h2 className="text-lg font-semibold">
          Upcoming events
        </h2>

        {upcoming.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            No upcoming events or deadlines.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {upcoming.map(event => (
              <button
                key={`${event.category}-${event.id}`}
                onClick={() => {
                  setSelectedDate(event.date)
                  setCurrentMonth(
                    new Date(`${event.date}T00:00:00`)
                  )
                }}
                className="flex w-full items-center gap-4 rounded-lg border border-zinc-500/20 p-4 text-left hover:bg-zinc-500/5"
              >
                <div className="min-w-12 rounded-lg bg-zinc-500/10 p-2 text-center">
                  <p className="text-xs text-zinc-500">
                    {new Date(
                      `${event.date}T00:00:00`
                    ).toLocaleDateString('en-US', {
                      month: 'short',
                    })}
                  </p>

                  <p className="text-xl font-bold">
                    {Number(event.date.slice(-2))}
                  </p>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words font-medium">
                    {event.title}
                  </h3>

                  <p className="mt-1 text-xs text-indigo-500">
                    {event.category}
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="text-zinc-500"
                />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
