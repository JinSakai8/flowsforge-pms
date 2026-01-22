
import { useForm } from 'react-hook-form';
import { CreateTaskDTO, Task } from '../../lib/api/tasks';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, updateTask } from '../../lib/api/tasks';
import { X } from 'lucide-react';

interface TaskModalProps {
    projectId: string;
    initialData?: Task;
    onClose: () => void;
}

export default function TaskModal({ projectId, initialData, onClose }: TaskModalProps) {
    const queryClient = useQueryClient();
    const { register, handleSubmit, formState: { errors } } = useForm<CreateTaskDTO>({
        defaultValues: initialData ? {
            project_id: projectId,
            title: initialData.title,
            status: initialData.status,
            priority: initialData.priority,
            start_date: initialData.start_date,
            end_date: initialData.end_date,
            assigned_to: initialData.assigned_to
        } : {
            project_id: projectId,
            status: 'todo',
            priority: 'medium',
        }
    });

    const createMutation = useMutation({
        mutationFn: createTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
            onClose();
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: CreateTaskDTO) => updateTask({ id: initialData!.id, updates: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
            onClose();
        }
    });

    const onSubmit = (data: CreateTaskDTO) => {
        // Ensure project_id is set
        const taskData = { ...data, project_id: projectId };

        if (initialData) {
            updateMutation.mutate(taskData);
        } else {
            createMutation.mutate(taskData);
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b border-slate-700">
                    <h2 className="text-xl font-bold text-slate-100">
                        {initialData ? 'Edytuj Zadanie' : 'Nowe Zadanie'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Tytuł Zadania</label>
                        <input
                            {...register('title', { required: 'Tytuł jest wymagany' })}
                            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            placeholder="np. Analiza wymagań"
                        />
                        {errors.title && <span className="text-red-400 text-xs">{errors.title.message}</span>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
                            <select
                                {...register('status')}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            >
                                <option value="todo">Do Zrobienia (Todo)</option>
                                <option value="in_progress">W Trakcie (In Progress)</option>
                                <option value="review">Weryfikacja (Review)</option>
                                <option value="done">Zrobione (Done)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Priorytet</label>
                            <select
                                {...register('priority')}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            >
                                <option value="low">Niski (Low)</option>
                                <option value="medium">Średni (Medium)</option>
                                <option value="high">Wysoki (High)</option>
                                <option value="critical">Krytyczny (Critical)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Data Rozpoczęcia</label>
                            <input
                                type="datetime-local"
                                {...register('start_date')}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Data Zakończenia</label>
                            <input
                                type="datetime-local"
                                {...register('end_date')}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Przypisane do (Opcjonalnie)</label>
                        <input
                            {...register('assigned_to')}
                            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            placeholder="np. Jan Kowalski"
                        />
                    </div>

                    <div className="flex justify-end pt-4 gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                        >
                            Anuluj
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2 bg-teal-600 hover:bg-teal-500 text-white font-medium rounded-lg shadow-lg shadow-teal-900/20 disabled:opacity-50 transition-all"
                        >
                            {isSubmitting ? 'Zapisywanie...' : (initialData ? 'Zapisz' : 'Dodaj Zadanie')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
