
export type TimerMode = 'focus' | 'shortBreak' | 'longBreak'

export interface StudySession {
  id: string
  duration: number
  completedAt: string
}

export interface TimerSettings {
  focus: number
  shortBreak: number
  longBreak: number
}
