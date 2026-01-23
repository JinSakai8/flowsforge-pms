import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getResources, deleteResource, createResource, updateResource, getWorkload, type Resource } from '../../lib/api/resources';
import { Plus, Trash2, Edit, Users, Wallet, Briefcase, Clock, ArrowLeft, X, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

export default function ResourceList() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingResource, setEditingResource] = useState<Resource | undefined>(undefined);
    const [viewingResource, setViewingResource] = useState<Resource | undefined>(undefined);

    const { data: resources, isLoading, error } = useQuery({
        queryKey: ['resources'],
        queryFn: getResources,
    });

    const deleteMutation = useMutation({
        mutationFn: deleteResource,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['resources'] });
        },
        onError: (err) => alert(`Błąd usuwania: ${(err as Error).message}`)
    });

    const handleDelete = (id: string) => {
        if (window.confirm('Czy na pewno chcesz usunąć ten zasób?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleEdit = (resource: Resource) => {
        setEditingResource(resource);
        setIsModalOpen(true);
    };

    if (isLoading) return <div className="text-center py-8 text-slate-500">Ładowanie zasobów...</div>;
    if (error) return <div className="p-4 bg-red-900/20 text-red-200 rounded-lg">Błąd: {(error as Error).message}</div>;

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
                        <Users className="text-teal-400" />
                        Zasoby
                    </h1>
                    <p className="text-slate-400 mt-1">Zarządzaj ludźmi i sprzętem w projektach</p>
                </div>
                <button
                    onClick={() => {
                        setEditingResource(undefined);
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg transition-all shadow-lg shadow-teal-900/20"
                >
                    <Plus size={20} />
                    Nowy Zasób
                </button>
            </div>

            <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-xl">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-slate-800 text-slate-200 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Nazwa</th>
                            <th className="px-6 py-4">Rola</th>
                            <th className="px-6 py-4 text-center">Stawka / h</th>
                            <th className="px-6 py-4 text-center">Pojemność (h/dzień)</th>
                            <th className="px-6 py-4 text-right">Akcje</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {resources?.map((resource) => (
                            <tr
                                key={resource.id}
                                onClick={() => setViewingResource(resource)}
                                className="hover:bg-slate-800/50 transition-colors cursor-pointer group"
                            >
                                <td className="px-6 py-4 font-medium text-slate-100 group-hover:text-teal-400 transition-colors">{resource.name}</td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 border border-slate-700 text-blue-400">
                                        <Briefcase size={12} />
                                        {resource.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    {resource.hourly_rate ? `${resource.hourly_rate} PLN` : '-'}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                                        <Clock size={14} />
                                        {resource.capacity_per_day}h
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right flex justify-end gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleEdit(resource); }}
                                        className="p-2 text-slate-400 hover:text-teal-400 transition-colors"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(resource.id); }}
                                        className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {resources?.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                    Brak zdefiniowanych zasobów. Dodaj pierwszy zasób.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <ResourceModal
                    initialData={editingResource}
                    onClose={() => setIsModalOpen(false)}
                />
            )}

            {viewingResource && (
                <ResourceDetailsModal
                    resource={viewingResource}
                    onClose={() => setViewingResource(undefined)}
                />
            )}
        </div>
    );
}


// Internal Component: ResourceDetailsModal
function ResourceDetailsModal({ resource, onClose }: { resource: Resource; onClose: () => void }) {
    const { data: workload } = useQuery({ queryKey: ['workload'], queryFn: getWorkload });

    // Calculate stats (Logic reused from Workload.tsx)
    const assignments = workload?.filter(a => a.resource_id === resource.id) || [];
    const totalAllocated = assignments.reduce((sum, a) => sum + (a.allocated_hours || 0), 0);
    const weeklyCapacity = (resource.capacity_per_day || 8) * 5;
    const percentage = Math.round((totalAllocated / weeklyCapacity) * 100);
    const isOverloaded = percentage > 100;

    const getBarColor = (p: number) => {
        if (p > 100) return 'bg-red-500';
        if (p >= 80) return 'bg-yellow-500';
        return 'bg-emerald-500';
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-slate-800/50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-100">{resource.name}</h2>
                        <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
                            <span>{resource.role}</span>
                            <span>•</span>
                            <span>{resource.hourly_rate} PLN/h</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Workload Section */}
                    <div>
                        <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-3">Obciążenie (Tydzień)</h3>
                        <div className="mb-2 flex justify-between items-end">
                            <span className={`text-2xl font-bold ${isOverloaded ? 'text-red-400' : 'text-slate-100'}`}>
                                {percentage}%
                            </span>
                            <span className="text-slate-400 text-sm">
                                {totalAllocated}h / {weeklyCapacity}h
                            </span>
                        </div>
                        <div className="h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                            <div
                                className={`h-full ${getBarColor(percentage)} transition-all duration-500`}
                                style={{ width: `${Math.min(percentage, 100)}%` }}
                            />
                        </div>
                        {isOverloaded && (
                            <div className="mt-2 flex items-center gap-2 text-red-400 text-sm">
                                <AlertCircle size={16} />
                                <span>Zasób jest przeciążony!</span>
                            </div>
                        )}
                    </div>

                    {/* Assignments List */}
                    <div>
                        <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-3">Przypisane Projekty i Zadania</h3>
                        <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden max-h-60 overflow-y-auto">
                            {assignments.length > 0 ? (
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-900 text-slate-400 text-xs">
                                        <tr>
                                            <th className="px-4 py-2">Zadanie</th>
                                            <th className="px-4 py-2 text-right">Godziny</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {assignments.map(a => (
                                            <tr key={a.task_id} className="text-slate-300">
                                                <td className="px-4 py-3">
                                                    <div className="font-medium">{a.task?.title}</div>
                                                    {a.task?.status === 'done' && <span className="text-xs text-green-500">Ukończone</span>}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono text-slate-400">
                                                    {a.allocated_hours}h
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="p-4 text-center text-slate-500 italic">
                                    Brak aktywnych przypisań.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-slate-700 bg-slate-800/30 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors border border-slate-700"
                    >
                        Zamknij
                    </button>
                </div>
            </div>
        </div>
    );
}

// Internal Component: ResourceModal
function ResourceModal({ initialData, onClose }: { initialData?: Resource; onClose: () => void }) {
    const queryClient = useQueryClient();
    const { register, handleSubmit, formState: { errors } } = useForm<Omit<Resource, 'id' | 'created_at' | 'user_id'>>({
        defaultValues: initialData || {
            capacity_per_day: 8,
            hourly_rate: 0
        }
    });

    const createMutation = useMutation({
        mutationFn: createResource,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['resources'] });
            onClose();
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: Partial<Resource>) => updateResource({ id: initialData!.id, updates: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['resources'] });
            onClose();
        }
    });

    const onSubmit = (data: any) => {
        if (initialData) {
            updateMutation.mutate(data);
        } else {
            createMutation.mutate(data);
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-md shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b border-slate-700">
                    <h2 className="text-xl font-bold text-slate-100">
                        {initialData ? 'Edytuj Zasób' : 'Nowy Zasób'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <Plus size={24} className="rotate-45" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Nazwa</label>
                        <input
                            {...register('name', { required: 'Nazwa jest wymagana' })}
                            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="Imie Nazwisko lub Nazwa Sprzętu"
                        />
                        {errors.name && <span className="text-red-400 text-xs">{errors.name.message}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Rola</label>
                        <input
                            {...register('role', { required: 'Rola jest wymagana' })}
                            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="np. Developer, Designer, Koparka"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Stawka (PLN/h)</label>
                            <div className="relative">
                                <Wallet size={16} className="absolute left-3 top-3 text-slate-500" />
                                <input
                                    type="number"
                                    step="0.01"
                                    {...register('hourly_rate', { valueAsNumber: true })}
                                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-teal-500 outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Pojemność (h/dzień)</label>
                            <input
                                type="number"
                                {...register('capacity_per_day', { valueAsNumber: true, min: 1, max: 24 })}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 outline-none"
                            />
                        </div>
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
                            className="px-6 py-2 bg-teal-600 hover:bg-teal-500 text-white font-medium rounded-lg disabled:opacity-50 transition-all"
                        >
                            {isSubmitting ? 'Zapisywanie...' : (initialData ? 'Zapisz' : 'Dodaj Zasób')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

