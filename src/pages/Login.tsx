/**
 * Login Component
 * 
 * Provides secure user authentication with rate limiting and error handling.
 * This component serves as the main entry point for users to access the FlowsForge PMS system.
 * 
 * Features:
 * - Client-side rate limiting to prevent brute force attacks (5 attempts per minute)
 * - Real-time error feedback with user-friendly messages
 * - Email normalization (trim + lowercase) for consistent authentication
 * - Secure password handling with Supabase authentication
 * - Accessible form with proper ARIA labels and autocomplete attributes
 * 
 * Security measures:
 * - Rate limiting prevents rapid login attempts
 * - Failed attempts are tracked and reported
 * - Successful login resets the limiter
 * - Credentials are sent securely via Supabase Auth
 * 
 * @component
 * @example
 * ```tsx
 * <Route path="/login" element={<Login />} />
 * ```
 */

import { useState, useRef, type ReactElement } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { RateLimiter } from '../lib/validation';

// Rate limiting configuration
// Zapobiega atakom brute force poprzez ograniczenie liczby prób logowania
const MAX_LOGIN_ATTEMPTS = 5; // Maksymalna liczba prób w danym przedziale czasu
const RATE_LIMIT_WINDOW_MS = 60000; // Okno czasowe w milisekundach (1 minuta)

/**
 * Login page component with authentication and rate limiting
 * 
 * @returns The rendered login form
 */
export default function Login(): ReactElement {
    // Form state management
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const navigate = useNavigate();

    // Rate limiter instance - używamy useRef aby zachować instancję między re-renderami
    // Ogranicza liczbę nieudanych prób logowania do MAX_LOGIN_ATTEMPTS w RATE_LIMIT_WINDOW_MS
    const rateLimiter = useRef(new RateLimiter(MAX_LOGIN_ATTEMPTS, RATE_LIMIT_WINDOW_MS));

    /**
     * Handles the login form submission with rate limiting and authentication
     * 
     * Flow:
     * 1. Prevents default form submission
     * 2. Checks rate limiting to prevent brute force attacks
     * 3. Normalizes email (trim whitespace, convert to lowercase)
     * 4. Attempts authentication via Supabase
     * 5. On failure: records attempt and shows error
     * 6. On success: resets rate limiter and redirects to dashboard
     * 
     * @param {React.FormEvent} e - The form submission event
     * @returns {Promise<void>}
     */
    const handleLogin = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();

        // Sprawdzenie limitu prób logowania
        // Jeśli użytkownik przekroczył dozwoloną liczbę prób, wyświetl komunikat
        if (!rateLimiter.current.canAttempt()) {
            const remainingSeconds = Math.ceil(rateLimiter.current.getRemainingTime() / 1000);
            setError(`Zbyt wiele prób logowania. Spróbuj ponownie za ${remainingSeconds} sekund.`);
            return;
        }

        setLoading(true);
        setError(null);

        // Próba autentykacji użytkownika
        // Email jest normalizowany (trim + lowercase) dla spójności w bazie danych
        const { error } = await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
        });

        if (error) {
            // Nieudana próba logowania - zapisz w rate limiter i pokaż błąd
            rateLimiter.current.recordAttempt();
            setError(error.message);
            setLoading(false);
        } else {
            // Udane logowanie - zresetuj licznik prób i przekieruj do dashboardu
            rateLimiter.current.reset();
            navigate('/');
        }
    };

    return (
        <div className="min-h-screen bg-deep-space relative flex items-center justify-center font-sans overflow-hidden">
            {/* Ambient Background Effects */}
            <div className="absolute inset-0 bg-cyber-grid opacity-20 pointer-events-none animate-grid-scroll"></div>
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-neon-purple/20 rounded-full blur-[128px] animate-pulse-glow"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-cyan/10 rounded-full blur-[128px] animate-pulse-glow delay-1000"></div>

            <div className="w-full max-w-md p-8 glass-panel rounded-2xl relative z-10 animate-float border-t border-white/10">
                {/* Header sekcja z nazwą aplikacji */}
                <div className="text-center mb-10">
                    <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan via-white to-neon-purple tracking-tight mb-2 drop-shadow-lg">
                        FlowsForge
                    </h2>
                    <p className="text-slate-400 text-sm tracking-widest uppercase font-medium">Project Management System</p>
                </div>

                {/* Error message display */}
                {error && (
                    <div
                        className="mb-6 p-4 bg-red-500/10 border border-red-500/30 text-red-200 rounded-xl text-sm backdrop-blur-sm shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                        role="alert"
                        aria-live="polite"
                    >
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                            {error}
                        </div>
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-6" aria-label="Formularz logowania">
                    {/* Email input field */}
                    <div className="group">
                        <label htmlFor="email" className="block text-xs font-medium text-neon-cyan mb-2 uppercase tracking-wider ml-1">
                            Email Access
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full glass-input rounded-xl px-4 py-3 outline-none transition-all"
                            placeholder="admin@flowsforge.com"
                            autoComplete="email"
                            aria-required="true"
                            aria-describedby="email-help"
                            required
                        />
                    </div>

                    {/* Password input field */}
                    <div className="group">
                        <label htmlFor="password" className="block text-xs font-medium text-neon-purple mb-2 uppercase tracking-wider ml-1">
                            Security Key
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full glass-input rounded-xl px-4 py-3 outline-none transition-all"
                            placeholder="••••••••"
                            autoComplete="current-password"
                            aria-required="true"
                            required
                        />
                    </div>

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-neon-cyan to-blue-600 hover:from-white hover:to-neon-cyan text-black hover:text-black font-bold py-3 rounded-xl transition-all duration-300 shadow-neon hover:shadow-neon-strong disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1 relative overflow-hidden group"
                        aria-busy={loading}
                    >
                        <span className="relative z-10 transition-colors">
                            {loading ? 'INITIALIZING...' : 'ESTABLISH LINK'}
                        </span>
                    </button>

                    {/* Link do strony rejestracji */}
                    <div className="text-center mt-6">
                        <Link
                            to="/signup"
                            className="text-slate-500 hover:text-neon-cyan text-sm transition-colors duration-300 font-mono"
                            aria-label="Przejdź do strony rejestracji"
                        >
                            [ CREATE NEW ACCOUNT ]
                        </Link>
                    </div>
                </form>
            </div>

            {/* Decorative Footer */}
            <div className="absolute bottom-4 text-slate-600 text-[10px] font-mono tracking-[0.2em] opacity-50">
                SYSTEM VER. 2.0.4 // SECURE CONNECTION
            </div>
        </div>
    );
}
