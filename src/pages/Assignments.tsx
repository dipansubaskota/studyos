
import { useState } from 'react'
import { Plus, Trash2, ClipboardList } from 'lucide-react'
import type { Assignment, Priority } from '../types/assignment'

type AssignmentsProps = {
  darkMode: boolean
  assignments: Assignment[]
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>
}

export default function Assignments({
  darkMode,
  assignments,
  setAssignments,
}: AssignmentsProps) {
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [filter, setFilter] = useState('All')

  const cardStyle = darkMode
    ? 'border-zinc-800 bg-zinc-900/50'
    : 'border-zinc-200 bg-white'

  const inputStyle = `w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500 ${
    darkMode
      ? 'border-zinc-800 bg-zinc-950 text-white scheme-dark'
      : 'border-zinc-200 bg-white text-zinc-900 scheme-light'
  }`

  function addAssignment() {
    if (!title.trim() || !subject.trim() || !dueDate) return

    const assignment: Assignment = {
      id: crypto.randomUUID(),
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    }

    setAssignments(previous => [...previous, assignment])

    setTitle('')
    setSubject('')
    setDueDate('')
    setPriority('Medium')
  }

  function toggleAssignment(id: string) {
    setAssignments(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }

  function deleteAssignment(id: string) {
    if (!window.confirm('Delete this assignment?')) return

    setAssignments(previous =>
      previous.filter(task => task.id !== id)
    )
  }

  const pending = assignments.filter(task => !task.completed).length
  const completed = assignments.filter(task => task.completed).length

  const filteredAssignments = assignments
    .filter(task => {
      if (filter === 'Pending') return !task.completed
      if (filter === 'Completed') return task.completed
      return true
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  return (
    <div className="mt-8 space-y-6">

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total assignments', value: assignments.length },
          { label: 'Pending', value: pending },
          { label: 'Completed', value: completed },
        ].map(stat => (
          <div
            key={stat.label}
            className={`rounded-xl border p-5 ${cardStyle}`}
          >
            <p className="text-sm text-zinc-500">{stat.label}</p>
            <h2 className="mt-3 text-3xl font-bold">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Assignment form */}

      <form
        onSubmit={event => {
          event.preventDefault()
          addAssignment()
        }}
        className={`space-y-4 rounded-xl border p-6 ${cardStyle}`}
      >
        <h2 className="text-lg font-semibold">New assignment</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span>Assignment title</span>
            <input
              required
              className={inputStyle}
              placeholder="Database assignment"
              value={title}
              onChange={event => setTitle(event.target.value)}
            />
          </label>

          <label className="space-y-2 text-sm">
            <span>Subject</span>
            <input
              required
              className={inputStyle}
              placeholder="Database Management"
              value={subject}
              onChange={event => setSubject(event.target.value)}
            />
          </label>

          <label className="space-y-2 text-sm">
            <span>Due date</span>
            <input
              required
              type="date"
              className={inputStyle}
              value={dueDate}
              onChange={event => setDueDate(event.target.value)}
            />
          </label>

          <label className="space-y-2 text-sm">
            <span>Priority</span>
            <select
              className={inputStyle}
              value={priority}
              onChange={event =>
                setPriority(event.target.value as Priority)
              }
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500"
        >
          <Plus size={18} />
          Add assignment
        </button>
      </form>

      {/* Assignment filters */}

      <div className="flex flex-wrap gap-2">
        {['All', 'Pending', 'Completed'].map(item => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            aria-pressed={filter === item}
            className={`rounded-lg px-4 py-2 text-sm ${
              filter === item
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-500 hover:bg-zinc-500/10'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Assignment list */}

      <div className="space-y-3">
        {filteredAssignments.length === 0 && (
          <div
            className={`rounded-xl border py-12 text-center ${cardStyle}`}
          >
            <ClipboardList
              size={40}
              className="mx-auto mb-4 text-zinc-500"
            />
            <h3 className="font-medium">No assignments found</h3>
            <p className="mt-2 text-sm text-zinc-500">
              Add an assignment or change your filter.
            </p>
          </div>
        )}

        {filteredAssignments.map(task => (
          <div
            key={task.id}
            className={`flex flex-wrap items-center gap-4 rounded-xl border p-5 ${cardStyle}`}
          >
            <input
              type="checkbox"
              aria-label={`Complete ${task.title}`}
              checked={task.completed}
              onChange={() => toggleAssignment(task.id)}
              className="h-5 w-5 accent-indigo-600"
            />

            <div className="min-w-0 flex-1">
              <h3
                className={`break-words font-medium ${
                  task.completed
                    ? 'text-zinc-500 line-through'
                    : ''
                }`}
              >
                {task.title}
              </h3>

              <p className="mt-1 text-sm text-zinc-500">
                {task.subject} · Due {task.dueDate}
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                task.priority === 'High'
                  ? 'bg-red-500/10 text-red-500'
                  : task.priority === 'Medium'
                    ? 'bg-amber-500/10 text-amber-500'
                    : 'bg-emerald-500/10 text-emerald-500'
              }`}
            >
              {task.priority}
            </span>

            <button
              onClick={() => deleteAssignment(task.id)}
              aria-label={`Delete ${task.title}`}
              className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-500"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
