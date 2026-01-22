
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../lib/api/dashboard';
import { Layout, CheckCircle, AlertTriangle, ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
    const { user } = useAuth();

    const { data: stats, isLoading, error } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: getDashboardStats,
    });

    const StatCard = ({ title, count, icon, color, borderColor }: any) => (
        <div className={`bg-slate-800 p-6 rounded-xl border ${borderColor} shadow-lg relative overflow-hidden group`}>
            <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
                {icon}
            </div>
            <div className="relative z-10">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${color} bg-opacity-20`}>
                    <div className={color.replace('text-', '')}>{icon}</div>
                </div>
                <h3 className="text-3xl font-bold text-slate-100 mb-1">{count ?? '-'}</h3>
                <p className="text-slate-400 text-sm font-medium">{title}</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-10">
                    <h1 className="text-3xl font-bold text-slate-100">
                        Witaj, <span className="text-teal-400">{user?.email?.split('@')[0]}</span>!
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Oto podsumowanie Twoich projektów i zadań na dzień dzisiejszy.
                    </p>
                </header>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-32 bg-slate-800 rounded-xl animate-pulse"></div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="p-4 bg-red-900/20 border border-red-800 text-red-200 rounded-lg mb-10">
                        Błąd ładowania statystyk: {(error as Error).message}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                        <StatCard
                            title="Aktywne Projekty"
                            count={stats?.activeProjects}
                            icon={<Layout size={32} />}
                            color="text-blue-400"
                            borderColor="border-slate-700"
                        />
                        <StatCard
                            title="Czekające Zadania"
                            count={stats?.pendingTasks}
                            icon={<Zap size={32} />}
                            color="text-yellow-400"
                            borderColor="border-slate-700"
                        />
                        <StatCard
                            title="Ukończone Zadania"
                            count={stats?.completedTasks}
                            icon={<CheckCircle size={32} />}
                            color="text-green-400"
                            borderColor="border-slate-700"
                        />
                        <StatCard
                            title="Pilne Zadania"
                            count={stats?.urgentTasks}
                            icon={<AlertTriangle size={32} />}
                            color="text-red-400"
                            borderColor="border-slate-700"
                        />
                    </div>
                )}

                <h2 className="text-xl font-bold text-slate-100 mb-6">Szybkie Akcje</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Link to="/projects" className="group bg-slate-800 p-8 rounded-xl border border-slate-700 hover:border-teal-500/50 transition-all hover:shadow-lg hover:shadow-teal-900/10 flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-teal-400 transition-colors">
                                Zarządzaj Projektami
                            </h3>
                            <p className="text-slate-400 text-sm">Przeglądaj projekty, dodawaj nowe i śledź postępy.</p>
                        </div>
                        <ArrowRight size={24} className="text-slate-500 group-hover:text-teal-400 transition-colors transform group-hover:translate-x-1" />
                    </Link>

                    <Link to="/timeline" className="group bg-slate-800 p-8 rounded-xl border border-slate-700 hover:border-blue-500/50 transition-all hover:shadow-lg hover:shadow-blue-900/10 flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-blue-400 transition-colors">
                                Harmonogram Pracy
                            </h3>
                            <p className="text-slate-400 text-sm">Wizualizacja Gantta dla wszystkich zadań w czasie.</p>
                        </div>
                        <ArrowRight size={24} className="text-slate-500 group-hover:text-blue-400 transition-colors transform group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
