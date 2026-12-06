
import {
  BookOpen,
  LayoutDashboard,
  ClipboardList,
  Timer,
  NotebookPen,
  CalendarDays,
  GraduationCap,
  ChartNoAxesCombined,
  Settings,
  Sun,
  Moon,
} from 'lucide-react'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Assignments', icon: ClipboardList },
  { name: 'Focus Timer', icon: Timer },
  { name: 'Notes', icon: NotebookPen },
  { name: 'Calendar', icon: CalendarDays },
  { name: 'GPA Calculator', icon: GraduationCap },
  { name: 'Analytics', icon: ChartNoAxesCombined },
  { name: 'Settings', icon: Settings },
]

type SidebarProps = {
  activePage: string
  setActivePage: (page: string) => void
  darkMode: boolean
  toggleTheme: () => void
}

export default function Sidebar({
  activePage,
  setActivePage,
  darkMode,
  toggleTheme,
}: SidebarProps) {
  return (
    <aside
      className={`flex min-h-screen w-64 shrink-0 flex-col border-r p-4 ${
        darkMode
          ? 'border-zinc-800 bg-zinc-950'
          : 'border-zinc-200 bg-white'
      }`}
    >
      <div className="mb-10 flex items-center gap-3 px-2 py-3">
        <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
          <BookOpen size={22} />
        </div>

        <div>
          <h1 className="text-xl font-bold">StudyOS</h1>
          <p className="text-xs text-zinc-500">
            Student workspace
          </p>
        </div>
      </div>

      <p className="mb-3 px-3 text-xs font-semibold tracking-widest text-zinc-500">
        WORKSPACE
      </p>

      <nav className="flex flex-col gap-1">
        {navigation.map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => setActivePage(name)}
            aria-current={activePage === name ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors ${
              activePage === name
                ? darkMode
                  ? 'bg-indigo-500/15 text-indigo-400'
                  : 'bg-indigo-50 text-indigo-700'
                : darkMode
                  ? 'text-zinc-400 hover:bg-zinc-900'
                  : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <button
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-500"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {darkMode ? 'Light mode' : 'Dark mode'}
        </button>

        <div className="mt-4 flex items-center gap-3 border-t border-zinc-500/20 pt-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
            S
          </div>
          <div>
            <p className="text-sm font-medium">Student</p>
            <p className="text-xs text-zinc-500">
              Personal workspace
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}
