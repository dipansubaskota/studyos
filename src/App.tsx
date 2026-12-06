
import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [darkMode, setDarkMode] = useState(true)

  return (
    <div
      className={`flex min-h-screen ${
        darkMode
          ? 'bg-[#09090b] text-zinc-100'
          : 'bg-zinc-50 text-zinc-900'
      }`}
    >
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        darkMode={darkMode}
        toggleTheme={() => setDarkMode(!darkMode)}
      />

      <main className="min-w-0 flex-1 p-6 lg:p-8">
        <p className="mb-2 text-xs font-semibold tracking-widest text-indigo-500">
          YOUR PRODUCTIVITY SPACE
        </p>

        <h1 className="text-3xl font-bold">
          {activePage === 'Overview'
            ? 'Welcome back, Student!'
            : activePage}
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          {activePage === 'Overview'
            ? 'Small steps today. Big results tomorrow.'
            : 'This workspace is under development.'}
        </p>

        {activePage === 'Overview' && (
          <Overview
            darkMode={darkMode}
            setActivePage={setActivePage}
          />
        )}
      </main>
    </div>
  )
}

export default App
