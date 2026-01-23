
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasksByProject, deleteTask, type Task } from '../../lib/api/tasks';
import { Plus, Trash2, Edit, Calendar, CheckCircle, Clock, AlertTriangle, LayoutGrid, List } from 'lucide-react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import TaskModal from './TaskModal';

interface ProjectTasksProps {
    projectId: string;
}

export default function ProjectTasks({ projectId }: ProjectTasksProps) {
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
    const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
    const queryClient = useQueryClient();

    const { data: tasks, isLoading, error } = useQuery({
        queryKey: ['tasks', projectId],
        queryFn: () => getTasksByProject(projectId),
    });

    const deleteMutation = useMutation({
        mutationFn: deleteTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
        }
    });

    const handleDelete = (id: string) => {
        if (window.confirm('Czy na pewno chcesz usunąć to zadanie?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleEdit = (task: Task) => {
        setEditingTask(task);
        setIsTaskModalOpen(true);
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'critical': return 'text-red-400 bg-red-400/10 border-red-400/20';
            case 'high': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
            case 'medium': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
            case 'low': return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
            default: return 'text-slate-400';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'done': return <CheckCircle size={16} className="text-green-400" />;
            case 'in_progress': return <Clock size={16} className="text-blue-400" />;
            case 'review': return <AlertTriangle size={16} className="text-orange-400" />;
            default: return <div className="w-4 h-4 rounded-full border-2 border-slate-500" />;
        }
    };

    if (isLoading) return <div className="text-center py-8 text-slate-500">Ładowanie zadań...</div>;
    if (error) return <div className="text-center py-8 text-red-500">Błąd: {(error as Error).message}</div>;

    const BoardView = () => {
        const columns = [
            { id: 'todo', title: 'Do Zrobienia' },
            { id: 'in_progress', title: 'W Trakcie' },
            { id: 'review', title: 'Weryfikacja' },
            { id: 'done', title: 'Zrobione' }
        ];

        return (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 overflow-x-auto pb-4">
                {columns.map(col => {
                    const colTasks = tasks?.filter(t => t.status === col.id) || [];
                    return (
                        <div key={col.id} className="min-w-[250px]">
                            <h4 className="text-sm font-medium text-slate-400 mb-3 uppercase tracking-wider flex justify-between">
                                {col.title}
                                <span className="bg-slate-800 px-2 py-0.5 rounded text-xs">{colTasks.length}</span>
                            </h4>
                            <div className="space-y-3">
                                {colTasks.map(task => (
                                    <div
                                        key={task.id}
                                        className="bg-slate-800 border border-slate-700 p-4 rounded-lg hover:border-slate-600 transition-all cursor-pointer group"
                                        onClick={() => handleEdit(task)}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${getPriorityColor(task.priority)} uppercase`}>
                                                {task.priority}
                                            </span>
                                        </div>
                                        <h5 className="text-slate-200 font-medium text-sm mb-2">{task.title}</h5>
                                        <div className="flex justify-between items-center text-xs text-slate-500 mt-3 pt-3 border-t border-slate-700/50">
                                            {task.end_date ? (
                                                <div className="flex items-center gap-1">
                                                    <Calendar size={12} />
                                                    <span>{format(new Date(task.end_date), 'dd MMM', { locale: pl })}</span>
                                                </div>
                                            ) : <span>-</span>}

                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                                <button onClick={(e) => { e.stopPropagation(); handleDelete(task.id); }} className="p-1 hover:text-red-400 rounded">
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {colTasks.length === 0 && (
                                    <div className="py-8 text-center border border-dashed border-slate-800 rounded-lg text-slate-600 text-xs">
                                        Pusto
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const ListView = () => (
        <div className="space-y-3">
            {tasks?.map((task) => (
                <div key={task.id} className="bg-slate-800 border border-slate-700 p-4 rounded-lg flex items-center gap-4 hover:border-slate-600 transition-colors">
                    <div className="p-2 bg-slate-900 rounded-lg">
                        {getStatusIcon(task.status)}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                            <h4 className="text-slate-200 font-medium truncate">{task.title}</h4>
                            <span className={`text-xs px-2 py-0.5 rounded border ${getPriorityColor(task.priority)} capitalize`}>
                                {task.priority}
                            </span>
                            <span className="text-xs text-slate-500 capitalize px-2 py-0.5 bg-slate-900 rounded">
                                {task.status.replace('_', ' ')}
                            </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                            {task.end_date && (
                                <div className="flex items-center gap-1">
                                    <Calendar size={12} />
                                    <span>{format(new Date(task.end_date), 'dd MMM', { locale: pl })}</span>
                                </div>
                            )}
                            {task.assigned_to && (
                                <span>Przypisane do: {task.assigned_to}</span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={() => handleEdit(task)} className="p-2 text-slate-400 hover:text-teal-400 transition-colors">
                            <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(task.id)} className="p-2 text-slate-400 hover:text-red-400 transition-colors">
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
            ))}

            {tasks?.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-xl">
                    <p className="text-slate-500">Brak zadań w tym projekcie.</p>
                </div>
            )}
        </div>
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <h3 className="text-lg font-bold text-slate-100">Zadania</h3>
                    <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                            title="Lista"
                        >
                            <List size={18} />
                        </button>
                        <button
                            onClick={() => setViewMode('board')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'board' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                            title="Tablica Kanban"
                        >
                            <LayoutGrid size={18} />
                        </button>
                    </div>
                </div>

                <button
                    onClick={() => {
                        setEditingTask(undefined);
                        setIsTaskModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-sm transition-colors"
                >
                    <Plus size={16} />
                    Dodaj Zadanie
                </button>
            </div>

            {viewMode === 'list' ? <ListView /> : <BoardView />}

            {isTaskModalOpen && (
                <TaskModal
                    projectId={projectId}
                    initialData={editingTask}
                    onClose={() => setIsTaskModalOpen(false)}
                />
            )}
        </div>
    );
}
