
import { useState, useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type {
  TimerMode,
  TimerSettings,
  StudySession,
} from '../types/session'

export function useFocusTimer() {
  const [settings, setSettings] =
    useLocalStorage<TimerSettings>('studyos-timer-settings', {
      focus: 25,
      shortBreak: 5,
      longBreak: 15,
    })

  const [sessions, setSessions] =
    useLocalStorage<StudySession[]>('studyos-sessions', [])

  const [mode, setMode] = useState<TimerMode>('focus')
  const [secondsLeft, setSecondsLeft] = useState(
    settings.focus * 60
  )

  const [deadline, setDeadline] = useState<number | null>(null)

  const running = deadline !== null

  useEffect(() => {
    if (deadline === null) return

    function tick() {
      const remaining = Math.max(
        0,
        Math.ceil((deadline! - Date.now()) / 1000)
      )

      setSecondsLeft(remaining)
    }

    tick()
    const interval = window.setInterval(tick, 250)

    return () => window.clearInterval(interval)
  }, [deadline])

  useEffect(() => {
    if (!running || secondsLeft !== 0) return

    setDeadline(null)

    if (mode === 'focus') {
      const session: StudySession = {
        id: crypto.randomUUID(),
        duration: settings.focus,
        completedAt: new Date().toISOString(),
      }

      setSessions(previous => [...previous, session])
    }
  }, [secondsLeft, running, mode, settings.focus, setSessions])

  function start() {
    if (running) return

    const duration =
      secondsLeft > 0 ? secondsLeft : settings[mode] * 60

    setSecondsLeft(duration)
    setDeadline(Date.now() + duration * 1000)
  }

  function pause() {
    if (deadline !== null) {
      setSecondsLeft(
        Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      )
    }

    setDeadline(null)
  }

  function reset() {
    setDeadline(null)
    setSecondsLeft(settings[mode] * 60)
  }

  function changeMode(nextMode: TimerMode) {
    setDeadline(null)
    setMode(nextMode)
    setSecondsLeft(settings[nextMode] * 60)
  }

  function updateSettings(next: TimerSettings) {
    const normalized = {
      focus: Math.max(1, Math.min(180, Math.round(next.focus || 25))),
      shortBreak: Math.max(1, Math.min(60, Math.round(next.shortBreak || 5))),
      longBreak: Math.max(1, Math.min(60, Math.round(next.longBreak || 15))),
    }

    setDeadline(null)
    setSettings(normalized)
    setSecondsLeft(normalized[mode] * 60)
  }

  return {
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
  }
}
