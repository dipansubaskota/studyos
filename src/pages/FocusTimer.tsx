
import {
  Play,
  Pause,
  RotateCcw,
  Clock,
  Target,
  Settings,
  History,
} from 'lucide-react'
import { useState } from 'react'
import type { useFocusTimer } from '../hooks/useFocusTimer'
import type { TimerMode } from '../types/session'

type FocusTimerProps = {
  darkMode: boolean
  timer: ReturnType<typeof useFocusTimer>
}

export default function FocusTimer({
  darkMode,
  timer,
}: FocusTimerProps) {
  const [showSettings, setShowSettings] = useState(false)

  const {
    mode,
    secondsLeft,
    running,
    settings,
    sessions,
    start,
    pause,
    reset,
    changeMode,
    updateSettings,
  } = timer

  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60

  const timeDisplay = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const progress = Math.min(
    1,
    Math.max(0, secondsLeft / (settings[mode] * 60))
  )

  const circumference = 2 * Math.PI * 110

  const todaySessions = sessions.filter(
    session =>
      new Date(session.completedAt).toDateString() ===
      new Date().toDateString()
  )

  const todayMinutes = todaySessions.reduce(
    (total, session) => total + session.duration,
    0
  )

  const cardStyle = darkMode
    ? 'border-zinc-800 bg-zinc-900/50'
    : 'border-zinc-200 bg-white'

  const modes: { label: string; value: TimerMode }[] = [
    { label: 'Focus', value: 'focus' },
    { label: 'Short break', value: 'shortBreak' },
    { label: 'Long break', value: 'longBreak' },
  ]

  return (
    <div className="mt-8 space-y-6">
      <section
        className={`rounded-2xl border p-6 ${cardStyle}`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Pomodoro timer</h2>

          <button
            aria-label="Timer settings"
            onClick={() => setShowSettings(!showSettings)}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-500/10"
          >
            <Settings size={20} />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {modes.map(item => (
            <button
              key={item.value}
              onClick={() => changeMode(item.value)}
              disabled={running}
              className={`rounded-lg px-4 py-2 text-sm disabled:opacity-50 ${
                mode === item.value
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-500 hover:bg-zinc-500/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto my-8 aspect-square w-full max-w-72">
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full -rotate-90"
          >
            <circle
              cx="120"
              cy="120"
              r="110"
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              className="text-zinc-500/20"
            />

            <circle
              cx="120"
              cy="120"
              r="110"
              fill="none"
              stroke={mode === 'focus' ? '#6366f1' : '#10b981'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-all duration-500"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-xs font-semibold tracking-widest text-zinc-500">
              {mode === 'focus' ? 'TIME TO FOCUS' : 'TAKE A BREAK'}
            </p>

            <h2 className="my-3 text-5xl font-bold tabular-nums">
              {timeDisplay}
            </h2>

            <p className="text-sm text-zinc-500">
              {running
                ? 'Session in progress'
                : secondsLeft === 0
                  ? 'Session completed!'
                  : 'Ready when you are'}
            </p>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <button
            onClick={running ? pause : start}
            className="flex min-w-36 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-500"
          >
            {running ? <Pause size={19} /> : <Play size={19} />}
            {running ? 'Pause' : 'Start'}
          </button>

          <button
            onClick={reset}
            aria-label="Reset timer"
            className="rounded-xl border border-zinc-500/20 px-4 hover:bg-zinc-500/10"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        {showSettings && (
          <div className="mt-8 space-y-4 border-t border-zinc-500/20 pt-6">
            <h3 className="font-semibold">Customize durations</h3>

            {modes.map(item => (
              <label
                key={item.value}
                className="flex items-center justify-between gap-4"
              >
                <span className="text-sm">{item.label}</span>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={item.value === 'focus' ? 180 : 60}
                    disabled={running}
                    value={settings[item.value]}
                    onChange={event => {
                      const value = Number(event.target.value)

                      if (value > 0) {
                        updateSettings({
                          ...settings,
                          [item.value]: value,
                        })
                      }
                    }}
                    className={`w-20 rounded-lg border p-2 text-center ${
                      darkMode
                        ? 'border-zinc-800 bg-zinc-950'
                        : 'border-zinc-200 bg-white'
                    }`}
                  />

                  <span className="text-sm text-zinc-500">
                    min
                  </span>
                </div>
              </label>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`rounded-xl border p-5 ${cardStyle}`}>
          <Clock size={20} className="mb-3 text-indigo-500" />

          <p className="text-sm text-zinc-500">
            Today's focus time
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {todayMinutes} min
          </h2>
        </div>

        <div className={`rounded-xl border p-5 ${cardStyle}`}>
          <Target size={20} className="mb-3 text-indigo-500" />

          <p className="text-sm text-zinc-500">
            Sessions completed today
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {todaySessions.length}
          </h2>
        </div>
      </div>

      <section className={`rounded-xl border p-6 ${cardStyle}`}>
        <div className="flex items-center gap-2">
          <History size={20} className="text-indigo-500" />
          <h2 className="font-semibold">Session history</h2>
        </div>

        {sessions.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            No completed sessions yet.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {[...sessions].reverse().map(session => (
              <div
                key={session.id}
                className="flex items-center justify-between rounded-lg border border-zinc-500/20 p-4"
              >
                <div>
                  <p className="font-medium">Focus session</p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {new Date(session.completedAt).toLocaleString()}
                  </p>
                </div>

                <span className="font-medium text-indigo-500">
                  {session.duration} min
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
