
import { useForm } from 'react-hook-form';
import { CreateProjectDTO, Project } from '../../lib/api/projects';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createProject, updateProject } from '../../lib/api/projects';
import { X } from 'lucide-react';

interface ProjectFormProps {
    initialData?: Project;
    onClose: () => void;
}

export default function ProjectForm({ initialData, onClose }: ProjectFormProps) {
    const queryClient = useQueryClient();
    const { register, handleSubmit, formState: { errors } } = useForm<CreateProjectDTO>({
        defaultValues: initialData ? {
            title: initialData.title,
            description: initialData.description || '',
            status: initialData.status,
            start_date: initialData.start_date,
            end_date: initialData.end_date,
        } : {
            status: 'active',
        }
    });

    const createMutation = useMutation({
        mutationFn: createProject,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            onClose();
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: CreateProjectDTO) => updateProject({ id: initialData!.id, updates: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            queryClient.invalidateQueries({ queryKey: ['project', initialData!.id] });
            onClose();
        }
    });

    const onSubmit = (data: CreateProjectDTO) => {
        if (initialData) {
            updateMutation.mutate(data);
        } else {
            createMutation.mutate(data);
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b border-slate-700">
                    <h2 className="text-xl font-bold text-slate-100">
                        {initialData ? 'Edytuj Projekt' : 'Nowy Projekt'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Nazwa Projektu</label>
                        <input
                            {...register('title', { required: 'Nazwa jest wymagana' })}
                            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            placeholder="np. Redesign Strony WWW"
                        />
                        {errors.title && <span className="text-red-400 text-xs">{errors.title.message}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Opis</label>
                        <textarea
                            {...register('description')}
                            rows={3}
                            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none resize-none"
                            placeholder="Krótki opis projektu..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Data Rozpoczęcia</label>
                            <input
                                type="date"
                                {...register('start_date')}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Data Zakończenia</label>
                            <input
                                type="date"
                                {...register('end_date')}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
                        <select
                            {...register('status')}
                            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                        >
                            <option value="active">W toku (Active)</option>
                            <option value="on_hold">Wstrzymany (On Hold)</option>
                            <option value="completed">Zakończony (Completed)</option>
                            <option value="archived">Zarchiwizowany (Archived)</option>
                        </select>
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
                            {isSubmitting ? 'Zapisywanie...' : (initialData ? 'Zapisz Zmiany' : 'Utwórz Projekt')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
