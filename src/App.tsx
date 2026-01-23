

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProjectsList from './pages/Projects/List';
import ProjectDetails from './pages/Projects/Details';
import TimelinePage from './pages/Timeline';
import ResourcesList from './pages/Resources/List';
import ResourceWorkload from './pages/Resources/Workload';
import GlobalTaskList from './pages/Tasks/List';

import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<ProjectsList />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/resources" element={<ResourcesList />} />
            <Route path="/resources/workload" element={<ResourceWorkload />} />
            <Route path="/tasks" element={<GlobalTaskList />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}