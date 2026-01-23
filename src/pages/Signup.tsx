/**
 * Signup Component
 * 
 * Provides secure user registration with real-time password validation feedback.
 * This component handles new user account creation with comprehensive security validation.
 * 
 * Features:
 * - Real-time password strength validation with visual feedback
 * - Email format validation before submission
 * - User-friendly error messages in Polish
 * - Success state with redirect to login
 * - Accessible form with proper ARIA attributes
 * 
 * Password requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * 
 * @component
 * @example
 * ```tsx
 * <Route path="/signup" element={<Signup />} />
 * ```
 */

import { useState, type ReactElement } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { validatePassword, validateEmail } from '../lib/validation';

/**
 * Props for the PasswordValidationFeedback component
 */
interface PasswordValidationFeedbackProps {
    /** Array of validation error messages to display */
    errors: string[];
}

/**
 * Displays real-time password validation feedback
 * Shows remaining requirements that need to be met for a valid password
 * 
 * @param {PasswordValidationFeedbackProps} props - Component props
 * @returns Validation feedback UI or null if no errors
 */
const PasswordValidationFeedback = ({ errors }: PasswordValidationFeedbackProps): ReactElement | null => {
    if (errors.length === 0) return null;

    return (
        <div
            className="mt-2 p-3 bg-yellow-900/20 border border-yellow-800 rounded-lg"
            role="alert"
            aria-live="polite"
        >
            <p className="text-yellow-200 text-xs font-medium mb-1">Wymagania hasła:</p>
            <ul className="text-yellow-300 text-xs space-y-1">
                {errors.map((error, index) => (
                    <li key={index} className="flex items-start">
                        <span className="mr-1">•</span>
                        <span>{error}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

/**
 * Signup page component with user registration and validation
 * 
 * @returns The rendered signup form or success message
 */
export default function Signup(): ReactElement {
    // Form state management
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<boolean>(false);
    const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

    /**
     * Handles password input changes with real-time validation feedback
     * Updates password state and validates strength on every keystroke
     * 
     * @param {string} value - New password value
     * @returns {void}
     */
    const handlePasswordChange = (value: string): void => {
        setPassword(value);

        // Walidacja hasła w czasie rzeczywistym - feedback dla użytkownika
        // Pokazujemy błędy tylko gdy użytkownik zaczął wpisywać hasło
        if (value.length > 0) {
            const validation = validatePassword(value);
            setPasswordErrors(validation.errors);
        } else {
            setPasswordErrors([]);
        }
    };

    /**
     * Handles the signup form submission
     * 
     * Flow:
     * 1. Prevents default form submission
     * 2. Validates email format
     * 3. Validates password strength
     * 4. Attempts user registration via Supabase
     * 5. On success: shows success message
     * 6. On failure: displays error message
     * 
     * @param {React.FormEvent} e - The form submission event
     * @returns {Promise<void>}
     */
    const handleSignup = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Walidacja adresu email przed wysłaniem
        if (!validateEmail(email)) {
            setError('Podaj poprawny adres email');
            setLoading(false);
            return;
        }

        // Walidacja siły hasła przed wysłaniem
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.isValid) {
            setError('Hasło nie spełnia wymagań bezpieczeństwa');
            setPasswordErrors(passwordValidation.errors);
            setLoading(false);
            return;
        }

        // Próba utworzenia nowego konta użytkownika
        // Email jest normalizowany (trim + lowercase) dla spójności
        const { error } = await supabase.auth.signUp({
            email: email.trim().toLowerCase(),
            password,
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            // Rejestracja zakończona sukcesem
            setSuccess(true);
            setLoading(false);
        }
    };

    // Success state - wyświetlane po pomyślnej rejestracji
    if (success) {
        return (
            <div className="min-h-screen bg-deep-space flex items-center justify-center font-sans relative overflow-hidden">
                <div className="absolute inset-0 bg-cyber-grid opacity-20 pointer-events-none animate-grid-scroll"></div>

                <div className="w-full max-w-md p-8 glass-panel rounded-2xl border-2 border-neon-cyan/20 shadow-neon text-center relative z-10 animate-float">
                    <div className="w-20 h-20 bg-neon-cyan/10 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(0,243,255,0.2)]">
                        <span className="text-4xl">🚀</span>
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Mission Ready!</h2>
                    <p className="text-slate-300 mb-8 leading-relaxed">
                        Konto utworzone. Sprawdź comms-link (email) w celu potwierdzenia lub zaloguj się bezpośrednio.
                    </p>
                    <Link
                        to="/login"
                        className="inline-block w-full bg-neon-cyan text-black font-bold px-8 py-3 rounded-xl hover:bg-white hover:shadow-neon-strong transition-all duration-300"
                        aria-label="Przejdź do strony logowania"
                    >
                        INITIALIZE LOGIN
                    </Link>
                </div>
            </div>
        );
    }

    // Main signup form
    return (
        <div className="min-h-screen bg-deep-space flex items-center justify-center font-sans relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute inset-0 bg-cyber-grid opacity-20 pointer-events-none animate-grid-scroll"></div>
            <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-neon-pink/10 rounded-full blur-[100px] animate-pulse-glow"></div>
            <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-neon-cyan/10 rounded-full blur-[120px] animate-pulse-glow delay-700"></div>

            <div className="w-full max-w-md p-8 glass-panel rounded-2xl relative z-10 border-t border-white/10 shadow-2xl backdrop-blur-3xl">
                {/* Header sekcja */}
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-pink via-white to-neon-purple mb-2">
                        Join the Grid
                    </h2>
                    <p className="text-slate-400 text-sm font-mono tracking-wider">NEW OPERATOR REGISTRATION</p>
                </div>

                {/* Error message */}
                {error && (
                    <div
                        className="mb-6 p-4 bg-red-500/10 border border-red-500/30 text-red-200 rounded-xl text-sm backdrop-blur-sm"
                        role="alert"
                        aria-live="polite"
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-lg">⚠️</span>
                            {error}
                        </div>
                    </div>
                )}

                <form onSubmit={handleSignup} className="space-y-5" aria-label="Formularz rejestracji">
                    {/* Email input field */}
                    <div className="group">
                        <label
                            htmlFor="signup-email"
                            className="block text-xs font-medium text-neon-pink mb-2 uppercase tracking-wider ml-1"
                        >
                            Comms ID (Email)
                        </label>
                        <input
                            id="signup-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full glass-input rounded-xl px-4 py-3 outline-none transition-all focus:border-neon-pink/50 focus:ring-neon-pink/50"
                            placeholder="user@flowsforge.com"
                            autoComplete="email"
                            aria-required="true"
                            required
                        />
                    </div>

                    {/* Password input field */}
                    <div className="group">
                        <label
                            htmlFor="signup-password"
                            className="block text-xs font-medium text-neon-purple mb-2 uppercase tracking-wider ml-1"
                        >
                            Security Token (Password)
                        </label>
                        <input
                            id="signup-password"
                            type="password"
                            value={password}
                            onChange={(e) => handlePasswordChange(e.target.value)}
                            className="w-full glass-input rounded-xl px-4 py-3 outline-none transition-all focus:border-neon-purple/50 focus:ring-neon-purple/50"
                            placeholder="••••••••"
                            autoComplete="new-password"
                            aria-required="true"
                            aria-describedby="password-requirements"
                            required
                        />
                        {/* Real-time password validation feedback */}
                        <PasswordValidationFeedback errors={passwordErrors} />
                    </div>

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-neon-pink to-purple-600 hover:from-white hover:to-neon-pink text-white hover:text-black font-bold py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_rgba(251,37,118,0.4)] transform hover:-translate-y-1 mt-4"
                        aria-busy={loading}
                    >
                        {loading ? 'PROCESSING...' : 'INITIATE REGISTRATION'}
                    </button>

                    {/* Link do strony logowania */}
                    <div className="text-center mt-6">
                        <Link
                            to="/login"
                            className="text-slate-500 hover:text-neon-cyan text-sm transition-colors duration-300 font-mono"
                            aria-label="Przejdź do strony logowania"
                        >
                            <span className="mr-2 opacity-50">&lt;</span>
                            RETURN TO LOGIN
                            <span className="ml-2 opacity-50">/&gt;</span>
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
