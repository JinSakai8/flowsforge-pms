
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAllTasks } from '../../lib/api/tasks';
import { ArrowLeft, CheckCircle, Clock, AlertTriangle, Play, Calendar, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';

export default function GlobalTaskList() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState<'all' | 'in_progress' | 'overdue' | 'urgent'>('all');

    const { data: tasks, isLoading, error } = useQuery({
        queryKey: ['all-tasks'],
        queryFn: getAllTasks,
    });

    const getFilteredTasks = () => {
        if (!tasks) return [];
        const now = new Date();

        return tasks.filter(task => {
            if (filter === 'all') return true;
            if (filter === 'in_progress') return task.status === 'in_progress';
            if (filter === 'urgent') return task.priority === 'critical' || task.priority === 'high';
            if (filter === 'overdue') {
                return task.end_date && new Date(task.end_date) < now && task.status !== 'done';
            }
            return true;
        });
    };

    const filteredTasks = getFilteredTasks();

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'done': return 'bg-green-500/20 text-green-400 border-green-500/50';
            case 'in_progress': return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
            case 'review': return 'bg-purple-500/20 text-purple-400 border-purple-500/50';
            default: return 'bg-slate-700/50 text-slate-400 border-slate-600';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'done': return 'Zrobione';
            case 'in_progress': return 'W Trakcie';
            case 'review': return 'Weryfikacja';
            default: return 'Do Zrobienia';
        }
    };

    const getPriorityIcon = (priority: string) => {
        switch (priority) {
            case 'critical': return <AlertTriangle size={16} className="text-red-500" />;
            case 'high': return <AlertTriangle size={16} className="text-orange-400" />;
            case 'medium': return <span className="w-2 h-2 rounded-full bg-yellow-400" />;
            default: return <span className="w-2 h-2 rounded-full bg-blue-400" />;
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen bg-slate-950">
            <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={16} /> Wróć do Dashboardu
            </button>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
                        <CheckCircle className="text-teal-400" />
                        Wszystkie Zadania
                    </h1>
                    <p className="text-slate-400 mt-1">Przegląd zadań ze wszystkich projektów</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-slate-800">
                <button
                    onClick={() => setFilter('all')}
                    className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 ${filter === 'all' ? 'border-teal-500 text-teal-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    Wszystkie
                </button>
                <button
                    onClick={() => setFilter('in_progress')}
                    className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 ${filter === 'in_progress' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <span className="flex items-center gap-2"><Play size={16} /> W Trakcie</span>
                </button>
                <button
                    onClick={() => setFilter('overdue')}
                    className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 ${filter === 'overdue' ? 'border-red-500 text-red-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <span className="flex items-center gap-2"><Clock size={16} /> Spóźnione</span>
                </button>
                <button
                    onClick={() => setFilter('urgent')}
                    className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 ${filter === 'urgent' ? 'border-orange-500 text-orange-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                >
                    <span className="flex items-center gap-2"><AlertTriangle size={16} /> Pilne</span>
                </button>
            </div>

            {/* List */}
            {isLoading ? (
                <div className="text-center py-12 text-slate-500">Ładowanie zadań...</div>
            ) : error ? (
                <div className="p-4 bg-red-900/20 text-red-200 rounded-lg">Błąd: {(error as Error).message}</div>
            ) : (
                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-xl">
                    <table className="w-full text-left text-sm text-slate-400">
                        <thead className="bg-slate-800 text-slate-200 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Zadanie</th>
                                <th className="px-6 py-4">Przypisane do</th>
                                <th className="px-6 py-4">Termin</th>
                                <th className="px-6 py-4 text-center">Priorytet</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {filteredTasks.length > 0 ? (
                                filteredTasks.map((task) => (
                                    <tr key={task.id} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${getStatusColor(task.status)}`}>
                                                {getStatusLabel(task.status)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-100">
                                            {task.title}
                                        </td>
                                        <td className="px-6 py-4">
                                            {task.assigned_to ? (
                                                <div className="flex items-center gap-2 text-slate-300">
                                                    <User size={14} />
                                                    {task.assigned_to}
                                                </div>
                                            ) : (
                                                <span className="text-slate-600 text-xs italic">Nieprzypisane</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {task.end_date ? (
                                                <div className={`flex items-center gap-2 ${new Date(task.end_date) < new Date() && task.status !== 'done' ? 'text-red-400 font-bold' : 'text-slate-300'
                                                    }`}>
                                                    <Calendar size={14} />
                                                    {format(new Date(task.end_date), 'dd MMM yyyy', { locale: pl })}
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex justify-center" title={task.priority}>
                                                {getPriorityIcon(task.priority)}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                        Brak zadań spełniających kryteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
