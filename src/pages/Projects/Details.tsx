
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProject, deleteProject } from '../../lib/api/projects';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ProjectTasks from '../../components/Tasks/ProjectTasks';
import ProjectForm from '../../components/Projects/ProjectForm';
import ProjectTimeline from '../../components/Projects/ProjectTimeline';
import ProjectKanban from '../../components/Projects/ProjectKanban';


import type { Project } from '../../lib/api/projects';

// Placeholder components for tabs
const OverviewTab = ({ project }: { project: Project }) => (
    <div className="space-y-6">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h3 className="text-lg font-bold text-slate-100 mb-4">Opis Projektu</h3>
            <p className="text-slate-300 leading-relaxed">
                {project.description || 'Brak opisu dla tego projektu.'}
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <span className="text-slate-400 text-sm block mb-1">Status</span>
                <span className="text-slate-100 font-medium capitalize">{project.status}</span>
            </div>
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <span className="text-slate-400 text-sm block mb-1">Data Startu</span>
                <span className="text-slate-100 font-medium">{project.start_date || '-'}</span>
            </div>
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <span className="text-slate-400 text-sm block mb-1">Termin</span>
                <span className="text-slate-100 font-medium">{project.end_date || '-'}</span>
            </div>
        </div>
    </div>
);

export default function ProjectDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    // State
    const [activeTab, setActiveTab] = useState<'overview' | 'kanban' | 'tasks' | 'timeline' | 'settings'>('kanban');
    const [isFormOpen, setIsFormOpen] = useState(false);

    // Queries
    const { data: project, isLoading, error } = useQuery({
        queryKey: ['project', id],
        queryFn: () => getProject(id!),
        enabled: !!id,
    });

    // Mutations
    const deleteMutation = useMutation({
        mutationFn: deleteProject,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            navigate('/projects');
        },
        onError: (err) => {
            console.error('Failed to delete project:', err);
            alert('Nie udało się usunąć projektu. Spróbuj ponownie.');
        }
    });

    const handleDelete = () => {
        if (window.confirm('Czy na pewno chcesz usunąć ten projekt? Tej operacji nie można cofnąć.')) {
            deleteMutation.mutate(id!);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-400"></div>
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className="p-8 text-center bg-slate-950 min-h-screen">
                <h2 className="text-xl text-red-400 mb-4 font-bold">Projekt nie znaleziony</h2>
                <button
                    onClick={() => navigate('/projects')}
                    className="text-slate-400 hover:text-white flex items-center justify-center gap-2 mx-auto"
                >
                    <ArrowLeft size={16} /> Powrót do listy
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/projects')}
                        className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors"
                    >
                        <ArrowLeft size={16} /> Wróć do projektów
                    </button>

                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-4xl font-bold text-slate-100 mb-2">{project.title}</h1>
                            <div className="flex items-center gap-3 text-slate-400">
                                <span className="bg-slate-800 px-3 py-1 rounded-full text-xs font-mono border border-slate-700">
                                    {id}
                                </span>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => setIsFormOpen(true)}
                                className="p-2 text-slate-400 hover:text-teal-400 hover:bg-slate-800 rounded-lg transition-colors"
                                title="Edytuj projekt"
                            >
                                <Edit size={20} />
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={deleteMutation.isPending}
                                className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                                title="Usuń projekt"
                            >
                                {deleteMutation.isPending ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-400"></div>
                                ) : (
                                    <Trash2 size={20} />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-slate-700 mb-8">
                    <nav className="flex gap-8">
                        {['overview', 'kanban', 'tasks', 'timeline', 'settings'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`
                  pb-4 text-sm font-medium border-b-2 transition-colors capitalize
                  ${activeTab === tab
                                        ? 'border-teal-500 text-teal-400'
                                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'}
                `}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {activeTab === 'overview' && <OverviewTab project={project} />}
                    {activeTab === 'kanban' && <ProjectKanban projectId={id!} />}
                    {activeTab === 'tasks' && <ProjectTasks projectId={id!} />}
                    {activeTab === 'timeline' && <ProjectTimeline projectId={id!} projectTitle={project.title} />}
                    {activeTab === 'settings' && <div className="text-slate-500 py-10 text-center">Ustawienia Projektu (Wkrótce)</div>}
                </div>
            </div>

            {/* Edit Modal */}
            {isFormOpen && (
                <ProjectForm
                    initialData={project}
                    onClose={() => setIsFormOpen(false)}
                />
            )}
        </div>
    );
}
