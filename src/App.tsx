import { useState, useEffect, lazy, Suspense } from "react";

import Sidebar from "./components/Sidebar";
import Overview from "./pages/Overview";
import ToastContainer from "./components/ToastContainer";
import ErrorBoundary from "./components/ErrorBoundary";
import PWAUpdater from "./components/PWAUpdater";

import { useLocalStorage } from "./hooks/useLocalStorage";
import { useFocusTimer } from "./hooks/useFocusTimer";

import type { Assignment } from "./types/assignment";
import { defaultProfile } from "./types/profile";
import type { StudentProfile } from "./types/profile";

const Assignments = lazy(() => import("./pages/Assignments"));
const FocusTimer = lazy(() => import("./pages/FocusTimer"));
const Notes = lazy(() => import("./pages/Notes"));
const Calendar = lazy(() => import("./pages/Calendar"));
const GPACalculator = lazy(() => import("./pages/GPACalculator"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Settings = lazy(() => import("./pages/Settings"));

function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[400px] flex-col items-center justify-center gap-4"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-500 motion-reduce:animate-none" />

      <p className="text-sm text-zinc-500">Loading workspace...</p>
    </div>
  );
}

const pageDescriptions: Record<string, string> = {
  Overview: "Small steps today. Big results tomorrow.",
  Assignments: "Organize and manage your academic workload.",
  "Focus Timer": "Stay focused. Make every minute count.",
  Notes: "Capture ideas. Organize knowledge.",
  Calendar: "Stay ahead of your academic deadlines.",
  "GPA Calculator": "Track your academic performance.",
  Analytics: "Understand your habits. Improve your performance.",
  Settings: "Make StudyOS truly yours.",
};

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [darkMode, setDarkMode] = useLocalStorage("studyos-theme", true);

  const [assignments, setAssignments] = useLocalStorage<Assignment[]>(
    "studyos-assignments",
    [],
  );

  const timer = useFocusTimer();

  const [profile, setProfile] = useLocalStorage<StudentProfile>(
    "studyos-profile",
    defaultProfile,
  );

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });

    document.title = `${activePage} | StudyOS`;
  }, [activePage]);

  function toggleTheme() {
    setDarkMode((previous) => !previous);
  }

  return (
    <div
      className={`flex min-h-screen flex-col lg:flex-row ${
        darkMode ? "bg-[#09090b] text-zinc-100" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        darkMode={darkMode}
        toggleTheme={toggleTheme}
        profile={profile}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="w-full min-w-0 flex-1 p-4 outline-none sm:p-6 lg:p-8"
      >
        <p className="mb-2 text-xs font-semibold tracking-widest text-indigo-500">
          YOUR PRODUCTIVITY SPACE
        </p>

        <h1 className="break-words text-2xl font-bold sm:text-3xl">
          {activePage === "Overview"
            ? `Welcome back, ${profile.name.trim() || "Student"}!`
            : activePage}
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          {pageDescriptions[activePage] ||
            "This workspace is under development."}
        </p>

        <ErrorBoundary key={activePage}>
          <Suspense fallback={<PageLoader />}>
            {activePage === "Overview" && (
              <Overview
                darkMode={darkMode}
                setActivePage={setActivePage}
                assignments={assignments}
                timer={timer}
              />
            )}

            {activePage === "Assignments" && (
              <Assignments
                darkMode={darkMode}
                assignments={assignments}
                setAssignments={setAssignments}
              />
            )}

            {activePage === "Focus Timer" && (
              <FocusTimer darkMode={darkMode} timer={timer} />
            )}

            {activePage === "Notes" && <Notes darkMode={darkMode} />}

            {activePage === "Calendar" && (
              <Calendar darkMode={darkMode} assignments={assignments} />
            )}

            {activePage === "GPA Calculator" && (
              <GPACalculator darkMode={darkMode} />
            )}

            {activePage === "Analytics" && (
              <Analytics
                darkMode={darkMode}
                assignments={assignments}
                sessions={timer.sessions}
              />
            )}

            {activePage === "Settings" && (
              <Settings
                darkMode={darkMode}
                toggleTheme={toggleTheme}
                profile={profile}
                setProfile={setProfile}
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </main>

      <ToastContainer darkMode={darkMode} />

      <PWAUpdater darkMode={darkMode} />
    </div>
  );
}

export default App;
