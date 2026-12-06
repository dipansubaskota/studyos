import { useEffect, useState } from "react";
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
  Menu,
  X,
} from "lucide-react";

import type { StudentProfile } from "../types/profile";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Assignments", icon: ClipboardList },
  { name: "Focus Timer", icon: Timer },
  { name: "Notes", icon: NotebookPen },
  { name: "Calendar", icon: CalendarDays },
  { name: "GPA Calculator", icon: GraduationCap },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Settings", icon: Settings },
];

type SidebarProps = {
  activePage: string;
  setActivePage: (page: string) => void;
  darkMode: boolean;
  toggleTheme: () => void;
  profile: StudentProfile;
};

export default function Sidebar({
  activePage,
  setActivePage,
  darkMode,
  toggleTheme,
  profile,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const studentName = profile.name.trim() || "Student";

  const initials = studentName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  function navigate(page: string) {
    setActivePage(page);
    setMobileOpen(false);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      {/* Mobile header */}
      <header
        className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 lg:hidden ${
          darkMode ? "border-zinc-800 bg-zinc-950" : "border-zinc-200 bg-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            aria-controls="studyos-sidebar"
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-500/10"
          >
            <Menu size={24} />
          </button>

          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-indigo-600 p-2 text-white">
              <BookOpen size={18} />
            </div>

            <span className="text-lg font-bold">StudyOS</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("Settings")}
          aria-label="Open profile settings"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white"
        >
          {initials}
        </button>
      </header>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Main sidebar */}
      <aside
        id="studyos-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r p-4 transition-transform duration-300 lg:sticky lg:top-0 lg:z-20 lg:translate-x-0 lg:visible ${
          mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        } ${
          darkMode ? "border-zinc-800 bg-zinc-950" : "border-zinc-200 bg-white"
        }`}
      >
        {/* Logo */}
        <div className="mb-8 flex items-center gap-3 px-2 py-3">
          <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
            <BookOpen size={22} />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold">StudyOS</h2>

            <p className="text-xs text-zinc-500">Student workspace</p>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-500/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 px-3 text-xs font-semibold tracking-widest text-zinc-500">
          WORKSPACE
        </p>

        {/* Navigation */}
        <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              type="button"
              key={name}
              onClick={() => navigate(name)}
              aria-current={activePage === name ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors ${
                activePage === name
                  ? darkMode
                    ? "bg-indigo-500/15 text-indigo-400"
                    : "bg-indigo-50 text-indigo-700"
                  : darkMode
                    ? "text-zinc-400 hover:bg-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              <Icon size={18} className="shrink-0" />

              <span>{name}</span>
            </button>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-500 transition-colors hover:bg-zinc-500/10"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}

            {darkMode ? "Light mode" : "Dark mode"}
          </button>

          {/* Personalized profile */}
          <button
            type="button"
            onClick={() => navigate("Settings")}
            aria-label="Edit student profile"
            className="mt-4 flex w-full items-center gap-3 border-t border-zinc-500/20 px-1 pt-4 text-left"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={studentName}>
                {studentName}
              </p>

              <p className="truncate text-xs text-zinc-500">
                Personal workspace
              </p>
            </div>

            <Settings size={16} className="shrink-0 text-zinc-500" />
          </button>
        </div>
      </aside>
    </>
  );
}
