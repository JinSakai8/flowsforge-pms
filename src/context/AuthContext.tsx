/**
 * Auth Context Module
 * 
 * Centralny system zarządzania stanem uwierzytelniania w aplikacji.
 * Odpowiada za śledzenie sesji użytkownika, statusu ładowania i udostępnianie tych danych
 * w całym drzewie komponentów React.
 * 
 * Features:
 * - Automatyczna inicjalizacja sesji przy starcie
 * - Nasłuchiwanie zmian w stanie autentykacji (logowanie/wylogowanie)
 * - Udostępnianie obiektu użytkownika i sesji Supabase
 * - Ochrona przed dostępem do hooka poza providerem
 */

import { createContext, useContext, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

/**
 * Interfejs definiujący kształt kontekstu autentykacji
 */
interface AuthContextType {
    /** Aktywna sesja użytkownika lub null */
    session: Session | null;
    /** Obiekt zalogowanego użytkownika lub null */
    user: User | null;
    /** Flaga wskazująca czy trwa ładowanie/weryfikacja sesji */
    loading: boolean;
}

/**
 * Domyślna wartość kontekstu (zabezpieczenie)
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Props dla komponentu AuthProvider
 */
interface AuthProviderProps {
    /** Komponenty potomne */
    children: ReactNode;
}

/**
 * Provider autentykacji
 * Opakowuje aplikację i zarządza stanem sesji
 * 
 * Lifecycle:
 * 1. Mount: Inicjalizacja pobierania sesji
 * 2. Subscription: Nasłuchiwanie zdarzeń auth (SIGNED_IN, SIGNED_OUT, etc.)
 * 3. Unmount: Czyszczenie subskrypcji
 * 
 * @param {AuthProviderProps} props - Children components
 * @returns {ReactElement} Provider wrapping children
 */
export const AuthProvider = ({ children }: AuthProviderProps): ReactElement => {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        // 1. Pobierz początkową sesję
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // 2. Skonfiguruj nasłuchiwanie zmian
        // Listener jest wywoływany automatycznie przy zmianach statusu auth
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // 3. Cleanup function - odsubskrybuj przy odmontowaniu
        return () => subscription.unsubscribe();
    }, []);

    const value: AuthContextType = {
        session,
        user,
        loading,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook do łatwego dostępu do kontekstu autentykacji
 * 
 * Wymaga użycia wewnątrz <AuthProvider>. W przeciwnym razie rzuci błąd,
 * co ułatwia debugowanie problemów z hierarchią komponentów.
 * 
 * @example
 * ```tsx
 * const { user, loading } = useAuth();
 * if (loading) return <Spinner />;
 * if (user) return <Dashboard />;
 * ```
 * 
 * @throws {Error} Jeśli użyte poza AuthProvider
 * @returns {AuthContextType} Obiekt z danymi sesji
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
};
