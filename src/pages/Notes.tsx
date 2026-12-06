
import { useState } from 'react'
import {
  Plus,
  Search,
  Pin,
  Trash2,
  Download,
  NotebookPen,
  Eye,
  Pencil,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Note } from '../types/note'

type NotesProps = {
  darkMode: boolean
}

export default function Notes({ darkMode }: NotesProps) {
  const [notes, setNotes] = useLocalStorage<Note[]>(
    'studyos-notes',
    []
  )

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All notes')
  const [preview, setPreview] = useState(false)

  const selectedNote = notes.find(note => note.id === selectedId)

  const subjects = [
    ...new Set(notes.map(note => note.subject).filter(Boolean)),
  ]

  const filteredNotes = notes
    .filter(note => {
      const query = search.toLowerCase()

      const matchesSearch =
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.subject.toLowerCase().includes(query)

      const matchesFilter =
        filter === 'All notes' ||
        (filter === 'Pinned' && note.pinned) ||
        note.subject === filter

      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) {
        return Number(b.pinned) - Number(a.pinned)
      }

      return b.updatedAt.localeCompare(a.updatedAt)
    })

  const cardStyle = darkMode
    ? 'border-zinc-800 bg-zinc-900/50'
    : 'border-zinc-200 bg-white'

  const inputStyle = darkMode
    ? 'border-zinc-800 bg-zinc-950'
    : 'border-zinc-200 bg-white'

  function createNote() {
    const now = new Date().toISOString()

    const note: Note = {
      id: crypto.randomUUID(),
      title: 'Untitled note',
      content: '',
      subject: 'General',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    }

    setNotes(previous => [note, ...previous])
    setSelectedId(note.id)
    setSearch('')
    setFilter('All notes')
    setPreview(false)
  }

  function updateNote(id: string, changes: Partial<Note>) {
    setNotes(previous =>
      previous.map(note =>
        note.id === id
          ? {
              ...note,
              ...changes,
              updatedAt: new Date().toISOString(),
            }
          : note
      )
    )
  }

  function deleteNote(id: string) {
    if (!window.confirm('Delete this note permanently?')) return

    setNotes(previous => previous.filter(note => note.id !== id))

    if (selectedId === id) {
      setSelectedId(null)
    }
  }

  function downloadNote(note: Note) {
    const content = `# ${note.title}\n\n${note.content}`

    const blob = new Blob([content], {
      type: 'text/markdown;charset=utf-8',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download =
      `${note.title.replace(/[<>:"/\\|?*]/g, '-') || 'note'}.md`

    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">My notes</h2>

          <p className="mt-1 text-sm text-zinc-500">
            {notes.length} notes in your workspace
          </p>
        </div>

        <button
          onClick={createNote}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-500"
        >
          <Plus size={18} />
          New note
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className={`rounded-xl border p-4 ${cardStyle}`}>
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-zinc-500"
            />

            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search notes..."
              className={`w-full rounded-lg border py-3 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 ${inputStyle}`}
            />
          </div>

          <div className="my-4 flex flex-wrap gap-2">
            {['All notes', 'Pinned', ...subjects].map(item => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-xs ${
                  filter === item
                    ? 'bg-indigo-600 text-white'
                    : 'bg-zinc-500/10 text-zinc-500'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="max-h-[650px] space-y-3 overflow-y-auto">
            {filteredNotes.length === 0 && (
              <p className="py-10 text-center text-sm text-zinc-500">
                No notes found.
              </p>
            )}

            {filteredNotes.map(note => (
              <button
                key={note.id}
                onClick={() => {
                  setSelectedId(note.id)
                  setPreview(false)
                }}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  selectedId === note.id
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-zinc-500/20 hover:bg-zinc-500/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-indigo-500">
                    {note.subject || 'General'}
                  </span>

                  {note.pinned && (
                    <Pin size={15} className="text-indigo-500" />
                  )}
                </div>

                <h3 className="mt-2 truncate font-semibold">
                  {note.title || 'Untitled note'}
                </h3>

                <p className="mt-2 line-clamp-2 text-xs text-zinc-500">
                  {note.content || 'Empty note'}
                </p>

                <p className="mt-3 text-xs text-zinc-500">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section
          className={`min-h-[550px] rounded-xl border p-6 xl:col-span-2 ${cardStyle}`}
        >
          {!selectedNote ? (
            <div className="flex h-full min-h-[500px] flex-col items-center justify-center text-center">
              <NotebookPen
                size={48}
                className="mb-4 text-indigo-500"
              />

              <h2 className="text-lg font-semibold">
                Your ideas start here
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                Create a new note or select an existing one.
              </p>

              <button
                onClick={createNote}
                className="mt-5 rounded-lg bg-indigo-600 px-5 py-3 text-sm text-white"
              >
                Create a note
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-emerald-500">
                  Autosave enabled
                </span>

                <div className="flex gap-2">
                  <button
                    title="Pin note"
                    aria-label="Toggle pin"
                    onClick={() =>
                      updateNote(selectedNote.id, {
                        pinned: !selectedNote.pinned,
                      })
                    }
                    className={`rounded-lg p-2 hover:bg-zinc-500/10 ${
                      selectedNote.pinned
                        ? 'text-indigo-500'
                        : 'text-zinc-500'
                    }`}
                  >
                    <Pin size={19} />
                  </button>

                  <button
                    title="Download Markdown"
                    aria-label="Download note"
                    onClick={() => downloadNote(selectedNote)}
                    className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-500/10"
                  >
                    <Download size={19} />
                  </button>

                  <button
                    title="Delete note"
                    aria-label="Delete note"
                    onClick={() => deleteNote(selectedNote.id)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 size={19} />
                  </button>
                </div>
              </div>

              <input
                value={selectedNote.title}
                onChange={event =>
                  updateNote(selectedNote.id, {
                    title: event.target.value,
                  })
                }
                placeholder="Note title"
                className="w-full bg-transparent text-3xl font-bold outline-none"
              />

              <input
                value={selectedNote.subject}
                onChange={event =>
                  updateNote(selectedNote.id, {
                    subject: event.target.value,
                  })
                }
                placeholder="Subject or category"
                className={`w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500 ${inputStyle}`}
              />

              <div className="flex gap-2 border-b border-zinc-500/20 pb-3">
                <button
                  onClick={() => setPreview(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                    !preview
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-500'
                  }`}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  onClick={() => setPreview(true)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                    preview
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-500'
                  }`}
                >
                  <Eye size={15} />
                  Preview
                </button>
              </div>

              {preview ? (
                <div className="min-h-[350px] break-words text-sm leading-relaxed [&_h1]:my-4 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:my-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:my-3 [&_h3]:text-xl [&_h3]:font-semibold [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-500/10 [&_pre]:p-4 [&_code]:text-indigo-500 [&_a]:text-indigo-500 [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-500 [&_blockquote]:pl-4 [&_table]:w-full [&_td]:border [&_td]:border-zinc-500/30 [&_td]:p-2 [&_th]:border [&_th]:border-zinc-500/30 [&_th]:p-2">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {selectedNote.content || '*Nothing to preview yet.*'}
                  </ReactMarkdown>
                </div>
              ) : (
                <textarea
                  value={selectedNote.content}
                  onChange={event =>
                    updateNote(selectedNote.id, {
                      content: event.target.value,
                    })
                  }
                  placeholder="Start writing your notes here... Markdown is supported!"
                  className="min-h-[350px] w-full resize-y bg-transparent text-sm leading-relaxed outline-none"
                />
              )}

              <div className="flex flex-wrap justify-between gap-2 border-t border-zinc-500/20 pt-4 text-xs text-zinc-500">
                <span>
                  {selectedNote.content.trim()
                    ? selectedNote.content.trim().split(/\s+/).length
                    : 0}{' '}
                  words
                </span>

                <span>
                  {selectedNote.content.length} characters
                </span>

                <span>
                  Edited {new Date(selectedNote.updatedAt).toLocaleTimeString()}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

