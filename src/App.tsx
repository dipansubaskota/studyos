import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Overview from "./pages/Overview";
import Assignments from "./pages/Assignments";
import FocusTimer from "./pages/FocusTimer";
import Notes from "./pages/Notes";
import Calendar from "./pages/Calendar";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useFocusTimer } from "./hooks/useFocusTimer";
import type { Assignment } from "./types/assignment";
import GPACalculator from "./pages/GPACalculator";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import { defaultProfile } from "./types/profile";
import type { StudentProfile } from "./types/profile";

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

  return (
    <div
      className={`flex min-h-screen ${
        darkMode ? "bg-[#09090b] text-zinc-100" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        darkMode={darkMode}
        toggleTheme={() => setDarkMode((previous) => !previous)}
      />

      <main className="min-w-0 flex-1 p-6 lg:p-8">
        <p className="mb-2 text-xs font-semibold tracking-widest text-indigo-500">
          YOUR PRODUCTIVITY SPACE
        </p>

        <h1 className="text-3xl font-bold">
          {activePage === "Overview"
            ? `Welcome back, ${profile.name}!`
            : activePage}
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          {pageDescriptions[activePage] ||
            "This workspace is under development."}
        </p>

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
            toggleTheme={() => setDarkMode((previous) => !previous)}
            profile={profile}
            setProfile={setProfile}
          />
        )}
      </main>
    </div>
  );
}

export default App;
