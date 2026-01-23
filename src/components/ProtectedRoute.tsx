/**
 * ProtectedRoute Component
 * 
 * Wrapper for routes that require authentication.
 * Checks for active session and redirects to login if user is not authenticated.
 * 
 * Flow:
 * 1. Checks auth loading state -> Shows spinner
 * 2. Checks session existence -> If no session, redirects to /login
 * 3. If authenticated -> Renders child routes (Outlet)
 * 
 * @component
 * @example
 * ```tsx
 * <Route element={<ProtectedRoute />}>
 *   <Route path="/dashboard" element={<Dashboard />} />
 * </Route>
 * ```
 */

import { type ReactElement } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * Komponent chroniący trasy wymagające zalogowania
 * 
 * @returns {ReactElement} Router outlet lub Redirect lub LoadingSpinner
 */
export default function ProtectedRoute(): ReactElement {
    const { session, loading } = useAuth();

    // 1. Wait for auth check to complete
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    // 2. Redirect completely if not logged in
    if (!session) {
        // 'replace' ensures functionality of browser back button works correctly
        return <Navigate to="/login" replace />;
    }

    // 3. Render the protected content
    return <Outlet />;
}
