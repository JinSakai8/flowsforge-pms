
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProjects, type Project } from '../../lib/api/projects';
import { Plus, FolderOpen, Calendar, MoreVertical, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import ProjectForm from '../../components/Projects/ProjectForm';
import { useNavigate } from 'react-router-dom';

export default function ProjectsList() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);
    const navigate = useNavigate();

    const { data: projects, isLoading, error } = useQuery({
        queryKey: ['projects'],
        queryFn: getProjects,
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'on_hold': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
            case 'archived': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
            default: return 'bg-slate-500/20 text-slate-400';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'active': return 'W toku';
            case 'completed': return 'Zakończony';
            case 'on_hold': return 'Wstrzymany';
            case 'archived': return 'Zarchiwizowany';
            default: return status;
        }
    };

    const handleEdit = (e: React.MouseEvent, project: Project) => {
        e.stopPropagation();
        setEditingProject(project);
        setIsFormOpen(true);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-400"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-900/20 border border-red-800 text-red-200 rounded-lg">
                Błąd ładowania projektów: {(error as Error).message}
            </div>
        );
    }

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={16} /> Wróć do Dashboardu
            </button>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100">Projekty</h1>
                    <p className="text-slate-400 mt-1">Zarządzaj swoimi projektami i zadaniami</p>
                </div>
                <button
                    onClick={() => {
                        setEditingProject(undefined);
                        setIsFormOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg transition-all shadow-lg shadow-teal-900/20"
                >
                    <Plus size={20} />
                    Nowy Projekt
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects?.map((project) => (
                    <div
                        key={project.id}
                        onClick={() => navigate(`/projects/${project.id}`)}
                        className="group bg-slate-800 border border-slate-700 hover:border-teal-500/50 rounded-xl p-6 cursor-pointer transition-all hover:shadow-xl hover:shadow-teal-900/10"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                                {getStatusLabel(project.status)}
                            </div>
                            <button
                                onClick={(e) => handleEdit(e, project)}
                                className="text-slate-500 hover:text-slate-300 p-1 rounded-md hover:bg-slate-700 transition-colors"
                            >
                                <MoreVertical size={16} />
                            </button>
                        </div>

                        <h3 className="text-xl font-bold text-slate-100 mb-2 truncate group-hover:text-teal-400 transition-colors">
                            {project.title}
                        </h3>

                        <p className="text-slate-400 text-sm mb-6 h-10 line-clamp-2">
                            {project.description || 'Brak opisu...'}
                        </p>

                        <div className="flex items-center gap-4 text-xs text-slate-500 border-t border-slate-700/50 pt-4">
                            <div className="flex items-center gap-1.5">
                                <FolderOpen size={14} />
                                <span>ID: {project.id.slice(0, 8)}</span>
                            </div>
                            {project.end_date && (
                                <div className="flex items-center gap-1.5 ml-auto">
                                    <Calendar size={14} />
                                    <span>{format(new Date(project.end_date), 'dd MMM yyyy', { locale: pl })}</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {projects?.length === 0 && (
                    <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-700 rounded-xl">
                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FolderOpen size={32} className="text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-300">Brak projektów</h3>
                        <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                            Nie masz jeszcze żadnych projektów. Utwórz pierwszy projekt, aby zacząć organizować zadania.
                        </p>
                    </div>
                )}
            </div>

            {isFormOpen && (
                <ProjectForm
                    initialData={editingProject}
                    onClose={() => setIsFormOpen(false)}
                />
            )}
        </div>
    );
}
