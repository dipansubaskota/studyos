
export const STORAGE_KEYS = [
  'studyos-theme',
  'studyos-assignments',
  'studyos-timer-settings',
  'studyos-sessions',
  'studyos-notes',
  'studyos-events',
  'studyos-semesters',
  'studyos-grade-scale',
  'studyos-profile',
] as const

type StorageKey = (typeof STORAGE_KEYS)[number]

interface StudyOSBackup {
  app: 'StudyOS'
  version: number
  exportedAt: string
  data: Partial<Record<StorageKey, string>>
}

// Create a backup of all StudyOS data
export function createBackup(): StudyOSBackup {
  const data: StudyOSBackup['data'] = {}

  STORAGE_KEYS.forEach(key => {
    const value = localStorage.getItem(key)

    if (value !== null) {
      data[key] = value
    }
  })

  return {
    app: 'StudyOS',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  }
}

// Download backup as a JSON file
export function downloadBackup() {
  const backup = createBackup()

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: 'application/json' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `studyos-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Restore data from a StudyOS backup
export async function restoreBackup(file: File) {
  const content = await file.text()
  const backup = JSON.parse(content)

  if (
    !backup ||
    backup.app !== 'StudyOS' ||
    backup.version !== 1 ||
    !backup.data ||
    typeof backup.data !== 'object' ||
    Array.isArray(backup.data)
  ) {
    throw new Error('Invalid StudyOS backup file.')
  }

  const entries: [StorageKey, string][] = []

  // Validate data before modifying storage
  for (const key of STORAGE_KEYS) {
    const value = backup.data[key]

    if (value !== undefined) {
      if (typeof value !== 'string') {
        throw new Error(`Invalid data for ${key}`)
      }

      JSON.parse(value)
      entries.push([key, value])
    }
  }

  if (entries.length === 0) {
    throw new Error('This backup contains no StudyOS data.')
  }

  const previous = createBackup()

  try {
    for (const [key, value] of entries) {
      localStorage.setItem(key, value)
    }
  } catch (error) {
    for (const key of STORAGE_KEYS) {
      const value = previous.data[key]

      if (value === undefined) {
        localStorage.removeItem(key)
      } else {
        localStorage.setItem(key, value)
      }
    }

    throw error
  }
}

// Calculate StudyOS storage usage in bytes
export function getStorageUsage() {
  return STORAGE_KEYS.reduce((total, key) => {
    const value = localStorage.getItem(key)

    return total + (
      value === null
        ? 0
        : new Blob([key, value]).size
    )
  }, 0)
}

// Format storage size
export function formatStorageSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

// Clear only StudyOS data
export function resetWorkspace() {
  STORAGE_KEYS.forEach(key => {
    localStorage.removeItem(key)
  })
}
