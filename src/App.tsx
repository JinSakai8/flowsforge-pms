

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import ProjectsList from './pages/Projects/List';
import ProjectDetails from './pages/Projects/Details';
import TimelinePage from './pages/Timeline';

function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center font-sans">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-bold text-teal-400 tracking-tight">
          FlowsForge <span className="text-slate-100">PMS</span>
        </h1>
        <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 shadow-xl max-w-md mx-auto">
          <p className="text-slate-300">
            Status systemu: <span className="text-green-400 font-mono font-bold">ONLINE</span>
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Architektura: React + Vite + Tailwind + Supabase
          </p>
          <div className="flex gap-4 justify-center mt-4">
            <a href="/projects" className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-medium rounded-lg transition-all text-sm">
              Projekty
            </a>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-slate-700 text-slate-300 rounded hover:bg-slate-600 transition-colors text-sm"
            >
              Odśwież
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<ProjectsList />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/timeline" element={<TimelinePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}