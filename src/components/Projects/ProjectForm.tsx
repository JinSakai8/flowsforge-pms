import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { CreateProjectDTO, Project } from '../../lib/api/projects';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createProject, updateProject } from '../../lib/api/projects';
import { X, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';

interface ProjectFormProps {
    initialData?: Project;
    onClose: () => void;
}

export default function ProjectForm({ initialData, onClose }: ProjectFormProps) {
    const [submitError, setSubmitError] = useState<string | null>(null);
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
        },
        onError: (error) => {
            console.error('Failed to create project:', error);
            setSubmitError(`Błąd tworzenia projektu: ${(error as Error).message}`);
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: CreateProjectDTO) => updateProject({ id: initialData!.id, updates: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            queryClient.invalidateQueries({ queryKey: ['project', initialData!.id] });
            onClose();
        },
        onError: (error) => {
            console.error('Failed to update project:', error);
            setSubmitError(`Błąd aktualizacji projektu: ${(error as Error).message}`);
        }
    });

    const onSubmit = (data: CreateProjectDTO) => {
        setSubmitError(null);
        if (initialData) {
            updateMutation.mutate(data);
        } else {
            createMutation.mutate(data);
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="glass-panel border-white/10 rounded-xl w-full max-w-lg shadow-2xl transform transition-all">
                <div className="flex justify-between items-center p-6 border-b border-white/5">
                    <h2 className="text-xl font-bold text-white tracking-tight">
                        {initialData ? 'Edytuj Projekt' : 'Nowy Projekt'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors p-1 hover:bg-white/5 rounded-lg"
                        aria-label="Zamknij"
                    >
                        <X size={24} />
                    </button>
                </div>

                {submitError && (
                    <div className="mx-6 mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
                        <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={18} />
                        <div className="text-sm text-red-200">{submitError}</div>
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                    <div className="group">
                        <label className="block text-xs font-medium text-neon-cyan mb-2 uppercase tracking-wider ml-1">
                            Nazwa Projektu
                        </label>
                        <input
                            {...register('title', { required: 'Nazwa jest wymagana' })}
                            className="w-full glass-input rounded-xl px-4 py-2 outline-none"
                            placeholder="np. Redesign Strony WWW"
                        />
                        {errors.title && <span className="text-red-400 text-xs mt-1 block px-1">{errors.title.message}</span>}
                    </div>

                    <div className="group">
                        <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider ml-1">Opis</label>
                        <textarea
                            {...register('description')}
                            rows={3}
                            className="w-full glass-input rounded-xl px-4 py-2 outline-none resize-none"
                            placeholder="Krótki opis projektu..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="group">
                            <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider ml-1">Data Rozpoczęcia</label>
                            <input
                                type="date"
                                {...register('start_date')}
                                className="w-full glass-input rounded-xl px-4 py-2 outline-none"
                            />
                        </div>
                        <div className="group">
                            <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider ml-1">Data Zakończenia</label>
                            <input
                                type="date"
                                {...register('end_date')}
                                className="w-full glass-input rounded-xl px-4 py-2 outline-none"
                            />
                        </div>
                    </div>

                    <div className="group">
                        <label className="block text-xs font-medium text-slate-300 mb-2 uppercase tracking-wider ml-1">Status</label>
                        <select
                            {...register('status')}
                            className="w-full glass-input rounded-xl px-4 py-2 outline-none appearance-none cursor-pointer"
                        >
                            <option value="active" className="bg-slate-900">W toku (Active)</option>
                            <option value="on_hold" className="bg-slate-900">Wstrzymany (On Hold)</option>
                            <option value="completed" className="bg-slate-900">Zakończony (Completed)</option>
                            <option value="archived" className="bg-slate-900">Zarchiwizowany (Archived)</option>
                        </select>
                    </div>

                    <div className="flex justify-end pt-4 gap-3 border-t border-white/5 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-slate-400 hover:text-white transition-colors hover:bg-white/5 rounded-lg text-sm font-medium"
                        >
                            Anuluj
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2 bg-gradient-to-r from-neon-cyan to-blue-600 hover:from-white hover:to-neon-cyan text-black font-bold rounded-lg shadow-neon hover:shadow-neon-strong transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <LoadingSpinner size="sm" color="border-black" label="Zapisywanie" />
                                    <span>Zapisywanie...</span>
                                </>
                            ) : (
                                <span>{initialData ? 'Zapisz Zmiany' : 'Utwórz Projekt'}</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
