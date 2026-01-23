
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCommentsConfig, addComment } from '../../lib/api/comments';
import { getAttachments, addAttachment, deleteAttachment } from '../../lib/api/attachments';
import { createTask, updateTask, getTaskDependencies, addTaskDependency, removeTaskDependency, getTasksByProject } from '../../lib/api/tasks';
import { getResources, assignResource } from '../../lib/api/resources';
import type { CreateTaskDTO, Task } from '../../lib/api/tasks';
import { X, Link as LinkIcon, Trash2, Plus, AlertCircle } from 'lucide-react';

interface TaskModalProps {
    projectId: string;
    initialData?: Task;
    onClose: () => void;
}

export default function TaskModal({ projectId, initialData, onClose }: TaskModalProps) {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<'details' | 'dependencies' | 'comments' | 'attachments'>('details');
    // State for new dependency form
    const [selectedPredecessor, setSelectedPredecessor] = useState('');
    const [dependencyType, setDependencyType] = useState<'FS' | 'SS' | 'FF' | 'SF'>('FS');

    const { register, handleSubmit, watch, formState: { errors } } = useForm<CreateTaskDTO>({
        defaultValues: initialData ? {
            project_id: projectId,
            title: initialData.title,
            status: initialData.status,
            priority: initialData.priority,
            start_date: initialData.start_date,
            end_date: initialData.end_date,
            assigned_to: initialData.assigned_to,
            color: initialData.color
        } : {
            project_id: projectId,
            status: 'todo',
            priority: 'medium',
        }
    });

    // Queries for Dependencies Tab
    const { data: projectTasks } = useQuery({
        queryKey: ['tasks', projectId],
        queryFn: () => getTasksByProject(projectId),
        enabled: !!initialData && activeTab === 'dependencies'
    });

    const { data: dependencies, isLoading: loadingDeps } = useQuery({
        queryKey: ['task-dependencies', initialData?.id],
        queryFn: () => getTaskDependencies(initialData!.id),
        enabled: !!initialData && activeTab === 'dependencies'
    });

    // Queries for Resources
    const { data: allResources } = useQuery({
        queryKey: ['resources'],
        queryFn: getResources,
    });

    // --- COMMENTS LOGIC ---
    const [newComment, setNewComment] = useState('');
    const { data: comments, isLoading: loadingComments } = useQuery({
        queryKey: ['comments', initialData?.id],
        queryFn: () => getCommentsConfig(initialData!.id),
        enabled: !!initialData && activeTab === 'comments'
    });

    const addCommentMutation = useMutation({
        mutationFn: addComment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['comments', initialData?.id] });
            setNewComment('');
        }
    });

    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !initialData) return;
        addCommentMutation.mutate({ taskId: initialData.id, content: newComment });
    };

    // --- ATTACHMENTS LOGIC ---
    const [newLinkName, setNewLinkName] = useState('');
    const [newLinkUrl, setNewLinkUrl] = useState('');
    const [newLinkType, setNewLinkType] = useState('link'); // link, figma, github

    const { data: attachments, isLoading: loadingAttachments } = useQuery({
        queryKey: ['attachments', initialData?.id],
        queryFn: () => getAttachments(initialData!.id),
        enabled: !!initialData && activeTab === 'attachments'
    });

    const addAttachmentMutation = useMutation({
        mutationFn: addAttachment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attachments', initialData?.id] });
            setNewLinkName('');
            setNewLinkUrl('');
        }
    });

    const deleteAttachmentMutation = useMutation({
        mutationFn: deleteAttachment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attachments', initialData?.id] });
        }
    });

    const handleAddAttachment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLinkName || !newLinkUrl || !initialData) return;
        addAttachmentMutation.mutate({
            taskId: initialData.id,
            name: newLinkName,
            type: newLinkType,
            url: newLinkUrl
        });
    };

    // Task Mutations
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

    const addDependencyMutation = useMutation({
        mutationFn: addTaskDependency,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['task-dependencies', initialData?.id] });
            setSelectedPredecessor('');
        },
        onError: (err) => alert(`Błąd dodawania relacji: ${(err as Error).message}`)
    });

    const assignResourceMutation = useMutation({
        mutationFn: assignResource,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workload'] });
        }
    });

    const removeDependencyMutation = useMutation({
        mutationFn: removeTaskDependency,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['task-dependencies', initialData?.id] });
        }
    });

    const onSubmit = async (data: CreateTaskDTO) => {
        const taskData = { ...data, project_id: projectId };
        let taskId: string | undefined;

        try {
            if (initialData) {
                await updateMutation.mutateAsync(taskData);
                taskId = initialData.id;
            } else {
                const newTask = await createMutation.mutateAsync(taskData);
                taskId = newTask.id;
            }

            if (taskId && data.assigned_to && allResources) {
                const resource = allResources.find(r => r.name === data.assigned_to);
                if (resource) {
                    await assignResourceMutation.mutateAsync({
                        taskId,
                        resourceId: resource.id,
                        allocatedHours: 8
                    });
                }
            }
        } catch (error) {
            console.error("Error saving task:", error);
        }
    };

    const handleAddDependency = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPredecessor || !initialData) return;

        addDependencyMutation.mutate({
            predecessorId: selectedPredecessor,
            successorId: initialData.id,
            type: dependencyType
        });
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    const availablePredecessors = projectTasks?.filter(t =>
        t.id !== initialData?.id &&
        !dependencies?.some(d => d.predecessor_id === t.id)
    );

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-0 md:p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 w-full h-full md:h-auto md:max-h-[90vh] md:max-w-lg md:rounded-xl shadow-2xl overflow-hidden flex flex-col">
                <div className="flex justify-between items-center p-4 md:p-6 border-b border-slate-700 shrink-0">
                    <h2 className="text-xl font-bold text-slate-100">
                        {initialData ? 'Edytuj Zadanie' : 'Nowe Zadanie'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {initialData && (
                    <div className="flex border-b border-slate-700 shrink-0 overflow-x-auto">
                        <button
                            onClick={() => setActiveTab('details')}
                            className={`flex-1 min-w-[80px] py-3 text-sm font-medium transition-colors ${activeTab === 'details'
                                ? 'bg-slate-800 text-teal-400 border-b-2 border-teal-400'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                }`}
                        >
                            Szczegóły
                        </button>
                        <button
                            onClick={() => setActiveTab('dependencies')}
                            className={`flex-1 min-w-[80px] py-3 text-sm font-medium transition-colors ${activeTab === 'dependencies'
                                ? 'bg-slate-800 text-teal-400 border-b-2 border-teal-400'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                }`}
                        >
                            Zależności
                        </button>
                        <button
                            onClick={() => setActiveTab('comments')}
                            className={`flex-1 min-w-[80px] py-3 text-sm font-medium transition-colors ${activeTab === 'comments'
                                ? 'bg-slate-800 text-teal-400 border-b-2 border-teal-400'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                }`}
                        >
                            Komentarze
                        </button>
                        <button
                            onClick={() => setActiveTab('attachments')}
                            className={`flex-1 min-w-[80px] py-3 text-sm font-medium transition-colors ${activeTab === 'attachments'
                                ? 'bg-slate-800 text-teal-400 border-b-2 border-teal-400'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                }`}
                        >
                            Zasoby
                        </button>
                    </div>
                )}

                <div className="overflow-y-auto p-6">
                    {activeTab === 'details' ? (
                        <form id="task-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                                        {...register('end_date', {
                                            validate: (value) => {
                                                if (!value) return true;
                                                const startDate = watch('start_date');
                                                if (startDate && new Date(value) < new Date(startDate)) {
                                                    return 'Data zakończenia nie może być wcześniejsza niż data rozpoczęcia';
                                                }
                                                return true;
                                            }
                                        })}
                                        className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                                    />
                                    {errors.end_date && <span className="text-red-400 text-xs mt-1 block">{errors.end_date.message}</span>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Przypisane do (Opcjonalnie)</label>
                                <select
                                    {...register('assigned_to')}
                                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                                >
                                    <option value="">Wybierz osobę/zasób...</option>
                                    {allResources?.map(resource => (
                                        <option key={resource.id} value={resource.name}>
                                            {resource.name} ({resource.role})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Kolor Zadania</label>
                                <div className="flex gap-3">
                                    {[
                                        { bg: 'bg-slate-600', value: '#475569' },
                                        { bg: 'bg-red-500', value: '#ef4444' },
                                        { bg: 'bg-orange-500', value: '#f97316' },
                                        { bg: 'bg-amber-500', value: '#f59e0b' },
                                        { bg: 'bg-green-500', value: '#22c55e' },
                                        { bg: 'bg-teal-500', value: '#14b8a6' },
                                        { bg: 'bg-blue-500', value: '#3b82f6' },
                                        { bg: 'bg-indigo-500', value: '#6366f1' },
                                        { bg: 'bg-purple-500', value: '#a855f7' },
                                        { bg: 'bg-pink-500', value: '#ec4899' },
                                    ].map((color) => (
                                        <label key={color.value} className="cursor-pointer relative">
                                            <input
                                                type="radio"
                                                {...register('color')}
                                                value={color.value}
                                                className="sr-only peer"
                                            />
                                            <div className={`w-8 h-8 rounded-full ${color.bg} border-2 border-transparent peer-checked:border-white peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-offset-slate-900 transition-all`}></div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </form>
                    ) : activeTab === 'dependencies' ? (
                        <div className="space-y-6">
                            <div className="space-y-3">
                                <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider">Aktualne Zależności</h3>

                                {loadingDeps && <div className="text-slate-500 text-sm">Ładowanie...</div>}

                                {!loadingDeps && dependencies?.length === 0 && (
                                    <div className="text-slate-500 text-sm border border-dashed border-slate-700 rounded-lg p-4 text-center">
                                        Brak zdefiniowanych zależności.
                                    </div>
                                )}

                                {dependencies?.map((dep) => (
                                    <div key={dep.id} className="bg-slate-800 p-3 rounded-lg border border-slate-700 flex justify-between items-center group">
                                        <div className="flex items-center gap-3">
                                            <LinkIcon size={16} className="text-teal-400" />
                                            <div>
                                                <div className="text-slate-200 font-medium">{dep.predecessor?.title}</div>
                                                <div className="text-xs text-slate-500">Typ relacji: {dep.type}</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeDependencyMutation.mutate(dep.id)}
                                            className="text-slate-500 hover:text-red-400 p-1 opacity-50 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-3">Dodaj Relację</h3>
                                <form onSubmit={handleAddDependency} className="flex gap-2">
                                    <select
                                        value={selectedPredecessor}
                                        onChange={(e) => setSelectedPredecessor(e.target.value)}
                                        className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500"
                                        required
                                    >
                                        <option value="">Wybierz zadanie nadrzędne...</option>
                                        {availablePredecessors?.map(task => (
                                            <option key={task.id} value={task.id}>
                                                {task.title}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        value={dependencyType}
                                        onChange={(e) => setDependencyType(e.target.value as any)}
                                        className="w-24 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500"
                                    >
                                        <option value="FS">FS (Koniec-Start)</option>
                                        <option value="SS">SS (Start-Start)</option>
                                        <option value="FF">FF (Koniec-Koniec)</option>
                                        <option value="SF">SF (Start-Koniec)</option>
                                    </select>
                                    <button
                                        type="submit"
                                        disabled={!selectedPredecessor || addDependencyMutation.isPending}
                                        className="bg-teal-600 hover:bg-teal-500 text-white p-2 rounded-lg disabled:opacity-50 transition-colors"
                                    >
                                        <Plus size={20} />
                                    </button>
                                </form>
                            </div>
                        </div>
                    ) : activeTab === 'comments' ? (
                        <div className="space-y-6 flex flex-col h-full">
                            <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider">Dyskusja</h3>

                            <div className="flex-1 space-y-4 overflow-y-auto max-h-[400px]">
                                {loadingComments && <div className="text-slate-500">Ładowanie komentarzy...</div>}
                                {!loadingComments && comments?.length === 0 && (
                                    <div className="text-center py-10 text-slate-500 italic bg-slate-800/20 rounded-xl">
                                        Brak komentarzy. Rozpocznij dyskusję!
                                    </div>
                                )}
                                {comments?.map(comment => (
                                    <div key={comment.id} className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                                            U
                                        </div>
                                        <div className="bg-slate-800/50 p-3 rounded-lg rounded-tl-none border border-slate-700/50 flex-1">
                                            <div className="text-slate-200 text-sm">{comment.content}</div>
                                            <div className="text-xs text-slate-500 mt-1">
                                                {new Date(comment.created_at).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleAddComment} className="flex gap-2">
                                <input
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Napisz komentarz..."
                                    className="flex-1 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 outline-none focus:border-teal-500"
                                />
                                <button
                                    type="submit"
                                    disabled={!newComment.trim() || addCommentMutation.isPending}
                                    className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-lg disabled:opacity-50 transition-colors"
                                >
                                    Wyślij
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="space-y-6 flex flex-col h-full">
                            <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl flex items-start gap-3">
                                <AlertCircle className="text-blue-400 shrink-0 mt-0.5" size={18} />
                                <div className="text-sm text-slate-300">
                                    Możesz tutaj dodać linki do zewnętrznych zasobów, np. projekty Figma, Pull Requesty, Dokumentację Google Docs.
                                </div>
                            </div>

                            <div className="flex-1 space-y-3">
                                {loadingAttachments && <div className="text-slate-500">Ładowanie zasobów...</div>}
                                {!loadingAttachments && attachments?.length === 0 && (
                                    <div className="text-center py-8 text-slate-500 italic border border-dashed border-slate-700 rounded-xl">
                                        Brak załączonych zasobów.
                                    </div>
                                )}
                                {attachments?.map(att => (
                                    <div key={att.id} className="bg-slate-800 p-3 rounded-lg border border-slate-700 flex justify-between items-center group">
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className={`p-2 rounded bg-slate-700 ${att.type === 'figma' ? 'text-purple-400' : att.type === 'github' ? 'text-white' : 'text-blue-400'}`}>
                                                <LinkIcon size={16} />
                                            </div>
                                            <div>
                                                <div className="text-slate-200 font-medium">{att.name}</div>
                                                <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-400 hover:underline block">
                                                    {att.url}
                                                </a>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => deleteAttachmentMutation.mutate(att.id)}
                                            className="text-slate-500 hover:text-red-400 p-2 opacity-50 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-3">Dodaj Link</h3>
                                <form onSubmit={handleAddAttachment} className="flex flex-col gap-3">
                                    <div className="flex gap-2">
                                        <input
                                            value={newLinkName}
                                            onChange={(e) => setNewLinkName(e.target.value)}
                                            placeholder="Nazwa (np. Makieta Figma)"
                                            className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500"
                                            required
                                        />
                                        <select
                                            value={newLinkType}
                                            onChange={(e) => setNewLinkType(e.target.value)}
                                            className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500 w-32"
                                        >
                                            <option value="link">Link</option>
                                            <option value="figma">Figma</option>
                                            <option value="github">GitHub</option>
                                        </select>
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            value={newLinkUrl}
                                            onChange={(e) => setNewLinkUrl(e.target.value)}
                                            placeholder="URL (https://...)"
                                            className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500"
                                            required
                                            type="url"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!newLinkName || !newLinkUrl || addAttachmentMutation.isPending}
                                            className="bg-teal-600 hover:bg-teal-500 text-white p-2 rounded-lg disabled:opacity-50 transition-colors w-20 flex justify-center items-center"
                                        >
                                            {addAttachmentMutation.isPending ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div> : <Plus size={20} />}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end p-6 border-t border-slate-700 shrink-0 gap-3 bg-slate-900">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                    >
                        {activeTab === 'details' ? 'Anuluj' : 'Zamknij'}
                    </button>

                    {activeTab === 'details' && (
                        <button
                            form="task-form"
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2 bg-teal-600 hover:bg-teal-500 text-white font-medium rounded-lg shadow-lg shadow-teal-900/20 disabled:opacity-50 transition-all"
                        >
                            {isSubmitting ? 'Zapisywanie...' : (initialData ? 'Zapisz' : 'Dodaj Zadanie')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
