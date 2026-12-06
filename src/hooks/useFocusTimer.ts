import { useState, useEffect, useRef } from 'react'
import { useLocalStorage } from './useLocalStorage'

import type {
  TimerMode,
  TimerSettings,
  StudySession,
} from '../types/session'

export function useFocusTimer() {
  const [settings, setSettings] =
    useLocalStorage<TimerSettings>(
      'studyos-timer-settings',
      {
        focus: 25,
        shortBreak: 5,
        longBreak: 15,
      }
    )

  const [sessions, setSessions] =
    useLocalStorage<StudySession[]>(
      'studyos-sessions',
      []
    )

  const [mode, setMode] =
    useState<TimerMode>('focus')

  const [secondsLeft, setSecondsLeft] =
    useState(settings.focus * 60)

  const [deadline, setDeadline] =
    useState<number | null>(null)

  const activeDeadline =
    useRef<number | null>(null)

  const running = deadline !== null

  useEffect(() => {
    if (deadline === null) return

    const target = deadline

    function tick() {
      if (activeDeadline.current !== target) return

      const remaining = Math.max(
        0,
        Math.ceil((target - Date.now()) / 1000)
      )

      setSecondsLeft(remaining)

      if (remaining !== 0) return

      activeDeadline.current = null

      setDeadline(null)

      if (mode === 'focus') {
        const session: StudySession = {
          id: crypto.randomUUID(),
          duration: settings.focus,
          completedAt: new Date().toISOString(),
        }

        setSessions(previous => [
          ...previous,
          session,
        ])
      }
    }

    const interval = window.setInterval(tick, 250)

    return () => window.clearInterval(interval)
  }, [
    deadline,
    mode,
    settings.focus,
    setSessions,
  ])

  function start() {
    if (activeDeadline.current !== null) return

    const duration =
      secondsLeft > 0
        ? secondsLeft
        : settings[mode] * 60

    const target =
      Date.now() + duration * 1000

    activeDeadline.current = target

    setSecondsLeft(duration)
    setDeadline(target)
  }

  function pause() {
    const target = activeDeadline.current

    if (target === null) return

    const remaining = Math.max(
      0,
      Math.ceil((target - Date.now()) / 1000)
    )

    activeDeadline.current = null

    setSecondsLeft(remaining)
    setDeadline(null)

    if (remaining === 0 && mode === 'focus') {
      const session: StudySession = {
        id: crypto.randomUUID(),
        duration: settings.focus,
        completedAt: new Date().toISOString(),
      }

      setSessions(previous => [
        ...previous,
        session,
      ])
    }
  }

  function reset() {
    activeDeadline.current = null

    setDeadline(null)
    setSecondsLeft(settings[mode] * 60)
  }

  function changeMode(nextMode: TimerMode) {
    activeDeadline.current = null

    setDeadline(null)
    setMode(nextMode)
    setSecondsLeft(settings[nextMode] * 60)
  }

  function updateSettings(next: TimerSettings) {
    const normalized = {
      focus: Math.max(
        1,
        Math.min(180, Math.round(next.focus || 25))
      ),

      shortBreak: Math.max(
        1,
        Math.min(60, Math.round(next.shortBreak || 5))
      ),

      longBreak: Math.max(
        1,
        Math.min(60, Math.round(next.longBreak || 15))
      ),
    }

    activeDeadline.current = null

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