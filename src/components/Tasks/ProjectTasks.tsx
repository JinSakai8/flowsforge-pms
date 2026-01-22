
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasksByProject, deleteTask, Task } from '../../lib/api/tasks';
import { Plus, Trash2, Edit, Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import TaskModal from './TaskModal';

interface ProjectTasksProps {
    projectId: string;
}

export default function ProjectTasks({ projectId }: ProjectTasksProps) {
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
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

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-100">Zadania</h3>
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
