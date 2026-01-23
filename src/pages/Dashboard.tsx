/**
 * Dashboard Component
 * 
 * Główny widok aplikacji wyświetlający podsumowanie aktywności i statystyki.
 * Prezentuje kluczowe metryki projektu oraz szybkie akcje dla użytkownika.
 * 
 * Features:
 * - Wyświetlanie statystyk w czasie rzeczywistym (projekty, zadania)
 * - Stan ładowania z animowanymi placeholderami (skeleton loading)
 * - Obsługa błędów autoryzacji i pobierania danych
 * - Responsywny grid kafelków statystyk
 * - Szybka nawigacja do najważniejszych sekcji
 * 
 * @component
 * @example
 * ```tsx
 * <Route path="/" element={<Dashboard />} />
 * ```
 */

import { type ReactElement } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../lib/api/dashboard';
import { Layout, CheckCircle, AlertTriangle, ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Props interfejs dla komponentu karty statystyk
 */
interface StatCardProps {
    /** Tytuł wyświetlany na karcie */
    title: string;
    /** Wartość liczbowa do wyświetlenia (może być undefined podczas ładowania) */
    count: number | undefined;
    /** Ikona React Node do wyświetlenia */
    icon: React.ReactNode;
    /** Klasa koloru tekstu dla licznika i ikony (np. 'text-blue-400') */
    color: string;
    /** Klasa koloru obramowania karty */
    borderColor: string;
    /** Opcjonalny link do przekierowania */
    to?: string;
}

/**
 * Komponent pojedynczej karty statystyki
 * Wyświetla ikonę, liczbę i opis w stylizowanym kontenerze
 * 
 * @param {StatCardProps} props - Właściwości komponentu
 * @returns {ReactElement} Wyrenderowana karta statystyki
 */
const StatCard = ({ title, count, icon, color, borderColor, to }: StatCardProps): ReactElement => {
    const CardContent = (
        <div
            className={`bg-slate-800 p-6 rounded-xl border ${borderColor} shadow-lg relative overflow-hidden group h-full transition-transform hover:scale-[1.02] cursor-pointer`}
            role="status"
            aria-label={`${title}: ${count ?? 'brak danych'}`}
        >
            {/* Tło ikony z efektem hover */}
            <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
                {icon}
            </div>

            <div className="relative z-10">
                {/* Ikona w kółku */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${color} bg-opacity-20`}>
                    <div className={color.replace('text-', '')}>{icon}</div>
                </div>

                {/* Licznik z obsługą braku danych */}
                <h3 className="text-3xl font-bold text-slate-100 mb-1">
                    {typeof count === 'number' ? count : '-'}
                </h3>
                <p className="text-slate-400 text-sm font-medium">{title}</p>
            </div>
        </div>
    );

    if (to) {
        return <Link to={to} className="block h-full">{CardContent}</Link>;
    }

    return CardContent;
};

/**
 * Główny komponent Dashboard
 * Zarządza pobieraniem danych i układem strony głównej
 * 
 * @returns {ReactElement} Wyrenderowany dashboard
 */
export default function Dashboard(): ReactElement {
    const { user } = useAuth();

    // Pobieranie statystyk z API przy użyciu React Query
    // Cache'owanie i automatyczne odświeżanie są zarządzane przez bibliotekę
    const { data: stats, isLoading, error } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: getDashboardStats,
    });

    // Extract username from email or default to 'Użytkownik'
    const userName = user?.email?.split('@')[0] ?? 'Użytkownik';

    return (
        <div className="min-h-screen bg-slate-950 p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-10">
                    <h1 className="text-3xl font-bold text-slate-100">
                        Witaj, <span className="text-teal-400">{userName}</span>!
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Oto podsumowanie Twoich projektów i zadań na dzień dzisiejszy.
                    </p>
                </header>

                {/* Sekcja statystyk z obsługą stanów ładowania i błędów */}
                {isLoading ? (
                    // Skeleton loading state
                    <div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
                        role="status"
                        aria-label="Ładowanie statystyk"
                    >
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-32 bg-slate-800 rounded-xl animate-pulse">
                                <span className="sr-only">Ładowanie...</span>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    // Error state display
                    <div
                        className="p-4 bg-red-900/20 border border-red-800 text-red-200 rounded-lg mb-10"
                        role="alert"
                    >
                        <h3 className="font-bold mb-1">Wystąpił błąd</h3>
                        <p>Nie udało się pobrać statystyk: {(error as Error).message}</p>
                    </div>
                ) : (
                    // Data display
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                        <StatCard
                            title="Aktywne Projekty"
                            count={stats?.activeProjects}
                            icon={<Layout size={32} />}
                            color="text-blue-400"
                            borderColor="border-slate-700"
                            to="/projects"
                        />
                        <StatCard
                            title="Czekające Zadania"
                            count={stats?.pendingTasks}
                            icon={<Zap size={32} />}
                            color="text-yellow-400"
                            borderColor="border-slate-700"
                            to="/timeline"
                        />
                        <StatCard
                            title="Ukończone Zadania"
                            count={stats?.completedTasks}
                            icon={<CheckCircle size={32} />}
                            color="text-green-400"
                            borderColor="border-slate-700"
                            to="/timeline"
                        />
                        <StatCard
                            title="Pilne Zadania"
                            count={stats?.urgentTasks}
                            icon={<AlertTriangle size={32} />}
                            color="text-red-400"
                            borderColor="border-slate-700"
                            to="/timeline"
                        />
                    </div>
                )}

                <h2 className="text-xl font-bold text-slate-100 mb-6">Szybkie Akcje</h2>

                {/* Quick Actions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Link
                        to="/projects"
                        className="group bg-slate-800 p-8 rounded-xl border border-slate-700 hover:border-teal-500/50 transition-all hover:shadow-lg hover:shadow-teal-900/10 flex items-center justify-between"
                        aria-label="Przejdź do zarządzania projektami"
                    >
                        <div>
                            <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-teal-400 transition-colors">
                                Zarządzaj Projektami
                            </h3>
                            <p className="text-slate-400 text-sm">Przeglądaj projekty, dodawaj nowe i śledź postępy.</p>
                        </div>
                        <ArrowRight size={24} className="text-slate-500 group-hover:text-teal-400 transition-colors transform group-hover:translate-x-1" />
                    </Link>

                    <Link
                        to="/timeline"
                        className="group bg-slate-800 p-8 rounded-xl border border-slate-700 hover:border-blue-500/50 transition-all hover:shadow-lg hover:shadow-blue-900/10 flex items-center justify-between"
                        aria-label="Przejdź do harmonogramu pracy"
                    >
                        <div>
                            <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-blue-400 transition-colors">
                                Harmonogram Pracy
                            </h3>
                            <p className="text-slate-400 text-sm">Wizualizacja Gantta dla wszystkich zadań w czasie.</p>
                        </div>
                        <ArrowRight size={24} className="text-slate-500 group-hover:text-blue-400 transition-colors transform group-hover:translate-x-1" />
                    </Link>


                    <Link
                        to="/resources"
                        className="group bg-slate-800 p-8 rounded-xl border border-slate-700 hover:border-teal-500/50 transition-all hover:shadow-lg hover:shadow-teal-900/10 flex items-center justify-between"
                        aria-label="Przejdź do zarządzania zasobami"
                    >
                        <div>
                            <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-teal-400 transition-colors">
                                Zasoby i Obciążenie
                            </h3>
                            <p className="text-slate-400 text-sm">Zarządzaj zespołem, sprzętem i sprawdzaj ich dostępność na wykresach.</p>
                        </div>
                        <ArrowRight size={24} className="text-slate-500 group-hover:text-teal-400 transition-colors transform group-hover:translate-x-1" />
                    </Link>

                    <Link
                        to="/tasks"
                        className="group bg-slate-800 p-8 rounded-xl border border-slate-700 hover:border-violet-500/50 transition-all hover:shadow-lg hover:shadow-violet-900/10 flex items-center justify-between"
                        aria-label="Przejdź do listy wszystkich zadań"
                    >
                        <div>
                            <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-violet-400 transition-colors">
                                Przegląd Zadań
                            </h3>
                            <p className="text-slate-400 text-sm">Monitoruj status, terminy i przypisania we wszystkich zadaniach.</p>
                        </div>
                        <ArrowRight size={24} className="text-slate-500 group-hover:text-violet-400 transition-colors transform group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
