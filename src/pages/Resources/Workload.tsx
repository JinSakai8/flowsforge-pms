import { useQuery } from '@tanstack/react-query';
import { getResources, getWorkload, type Resource } from '../../lib/api/resources';
import { Users, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ResourceWorkload() {
    const navigate = useNavigate();

    // Fetch resources and assignments (workload)
    const { data: resources } = useQuery({ queryKey: ['resources'], queryFn: getResources });
    const { data: workload } = useQuery({ queryKey: ['workload'], queryFn: getWorkload });

    // Helper to calculate load per resource
    const getResourceStats = (resource: Resource) => {
        // Find all assignments for this resource
        const assignments = workload?.filter(a => a.resource_id === resource.id) || [];

        // Sum detailed hours
        const totalAllocated = assignments.reduce((sum, a) => sum + (a.allocated_hours || 0), 0);

        // Calculate capacity (Assume 5 days/week)
        const weeklyCapacity = (resource.capacity_per_day || 8) * 5;
        const percentage = Math.round((totalAllocated / weeklyCapacity) * 100);

        return {
            totalAllocated,
            weeklyCapacity,
            percentage,
            assignments
        };
    };

    const getBarColor = (percentage: number) => {
        if (percentage > 100) return 'bg-red-500';
        if (percentage >= 80) return 'bg-yellow-500';
        return 'bg-emerald-500';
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
                        <Users className="text-blue-400" />
                        Obciążenie Zasobów
                    </h1>
                    <p className="text-slate-400 mt-1">Analiza wykorzystania zasobów w aktywnych projektach (Tygodniowo)</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resources?.map(resource => {
                    const stats = getResourceStats(resource);
                    const isOverloaded = stats.percentage > 100;

                    return (
                        <div key={resource.id} className={`bg-slate-900 border rounded-xl p-6 ${isOverloaded ? 'border-red-900/50' : 'border-slate-700'}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-100">{resource.name}</h3>
                                    <span className="text-sm text-slate-500">{resource.role}</span>
                                </div>
                                {isOverloaded && (
                                    <div className="flex items-center gap-1.5 text-red-400 text-xs font-bold bg-red-900/20 px-2 py-1 rounded">
                                        <AlertTriangle size={14} />
                                        PRZECIĄŻENIE
                                    </div>
                                )}
                            </div>

                            <div className="mb-6">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-300">Wykorzystanie</span>
                                    <span className={isOverloaded ? 'text-red-400 font-bold' : 'text-slate-300'}>
                                        {stats.totalAllocated}h / {stats.weeklyCapacity}h ({stats.percentage}%)
                                    </span>
                                </div>
                                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${getBarColor(stats.percentage)} transition-all duration-500`}
                                        style={{ width: `${Math.min(stats.percentage, 100)}%` }}
                                    />
                                </div>
                            </div>

                            <div className="border-t border-slate-800 pt-4">
                                <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">Przypisane Zadania</h4>
                                {stats.assignments.length > 0 ? (
                                    <ul className="space-y-2">
                                        {stats.assignments.map(assign => (
                                            <li key={assign.task_id} className="text-sm text-slate-400 flex justify-between">
                                                <span className="truncate max-w-[70%]">{assign.task?.title || 'Zadanie'}</span>
                                                <span className="font-medium text-slate-300">{assign.allocated_hours}h</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-slate-600 italic">Brak aktywnych zadań</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
