

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/Layout/MainLayout';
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
            <Route element={<MainLayout><Dashboard /></MainLayout>} path="/" />
            <Route element={<MainLayout><ProjectsList /></MainLayout>} path="/projects" />
            <Route element={<MainLayout><ProjectDetails /></MainLayout>} path="/projects/:id" />
            <Route element={<MainLayout><TimelinePage /></MainLayout>} path="/timeline" />
            <Route element={<MainLayout><ResourcesList /></MainLayout>} path="/resources" />
            <Route element={<MainLayout><ResourceWorkload /></MainLayout>} path="/resources/workload" />
            <Route element={<MainLayout><GlobalTaskList /></MainLayout>} path="/tasks" />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}