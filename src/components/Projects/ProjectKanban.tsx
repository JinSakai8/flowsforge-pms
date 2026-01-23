
import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasksByProject, updateTask, type Task } from '../../lib/api/tasks';
import { MoreHorizontal, Plus, GripVertical } from 'lucide-react';
import TaskModal from '../Tasks/TaskModal';

interface ProjectKanbanProps {
    projectId: string;
}

type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
    { id: 'todo', title: 'Do Zrobienia', color: 'border-slate-500' },
    { id: 'in_progress', title: 'W Trakcie', color: 'border-blue-500' },
    { id: 'review', title: 'Weryfikacja', color: 'border-purple-500' },
    { id: 'done', title: 'Ukończone', color: 'border-green-500' },
];

export default function ProjectKanban({ projectId }: ProjectKanbanProps) {
    const queryClient = useQueryClient();
    const [activeId, setActiveId] = useState<string | null>(null);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data: tasks, isLoading } = useQuery({
        queryKey: ['tasks', projectId],
        queryFn: () => getTasksByProject(projectId),
    });

    const updateStatusMutation = useMutation({
        mutationFn: updateTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
        }
    });

    const tasksByStatus = useMemo(() => {
        const grouped: Record<TaskStatus, Task[]> = {
            todo: [],
            in_progress: [],
            review: [],
            done: []
        };
        tasks?.forEach(task => {
            if (grouped[task.status]) {
                grouped[task.status].push(task);
            }
        });
        return grouped;
    }, [tasks]);

    const handleDragStart = (e: React.DragEvent, taskId: string) => {
        e.dataTransfer.setData('taskId', taskId);
        e.dataTransfer.effectAllowed = 'move';
        setActiveId(taskId);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        setActiveId(null);

        if (!taskId) return;

        const task = tasks?.find(t => t.id === taskId);
        if (task && task.status !== status) {
            updateStatusMutation.mutate({
                id: taskId,
                updates: { status }
            });
        }
    };

    if (isLoading) return <div className="text-center py-10 text-slate-500">Ładowanie tablicy...</div>;

    return (
        <div className="flex gap-6 overflow-x-auto pb-6 items-start min-h-[600px]">
            {COLUMNS.map(col => (
                <div
                    key={col.id}
                    className="flex-shrink-0 w-80 bg-slate-900/50 border border-slate-700/50 rounded-xl flex flex-col max-h-[calc(100vh-200px)]"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, col.id)}
                >
                    {/* Column Header */}
                    <div className={`p-4 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-900/95 backdrop-blur rounded-t-xl z-10 border-t-4 ${col.color}`}>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-100">{col.title}</h3>
                            <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full text-xs font-mono">
                                {tasksByStatus[col.id].length}
                            </span>
                        </div>
                        <button className="text-slate-500 hover:text-white transition-colors">
                            <MoreHorizontal size={16} />
                        </button>
                    </div>

                    {/* Tasks List */}
                    <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[150px]">
                        {tasksByStatus[col.id].map(task => (
                            <div
                                key={task.id}
                                draggable
                                onDragStart={(e) => handleDragStart(e, task.id)}
                                onClick={() => { setEditingTask(task); setIsModalOpen(true); }}
                                className={`
                                    bg-slate-800 border border-slate-700 p-4 rounded-lg shadow-sm cursor-grab active:cursor-grabbing hover:border-teal-500/50 transition-all group relative
                                    ${activeId === task.id ? 'opacity-50 rotate-2 scale-95' : 'hover:-translate-y-1 hover:shadow-lg'}
                                `}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div
                                        className="h-1.5 w-12 rounded-full mb-2"
                                        style={{ backgroundColor: task.color || '#64748b' }}
                                    ></div>
                                    <GripVertical size={14} className="text-slate-600 opacity-0 group-hover:opacity-100" />
                                </div>

                                <h4 className="text-slate-200 font-medium text-sm mb-2 line-clamp-2 leading-relaxed">
                                    {task.title}
                                </h4>

                                <div className="flex items-center justify-between text-xs text-slate-400 mt-3 pt-3 border-t border-slate-700/50">
                                    <div className="flex items-center gap-1.5">
                                        {task.assigned_to ? (
                                            <div className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300 border border-slate-600" title={task.assigned_to}>
                                                {task.assigned_to.charAt(0).toUpperCase()}
                                            </div>
                                        ) : (
                                            <span className="text-slate-600">-</span>
                                        )}
                                        {task.priority === 'critical' && <span className="text-red-400 font-bold">!!!</span>}
                                    </div>
                                    <span className="font-mono opacity-75">
                                        {task.id.slice(0, 4)}
                                    </span>
                                </div>
                            </div>
                        ))}
                        <button
                            onClick={() => { setEditingTask({ project_id: projectId, status: col.id } as any); setIsModalOpen(true); }}
                            className="w-full py-2 flex items-center justify-center gap-2 text-slate-500 hover:text-teal-400 hover:bg-slate-800/50 rounded-lg transition-all border border-transparent hover:border-dashed hover:border-teal-500/30 text-sm"
                        >
                            <Plus size={16} /> Dodaj zadanie
                        </button>
                    </div>
                </div>
            ))}

            {isModalOpen && (
                <TaskModal
                    projectId={projectId}
                    initialData={editingTask && editingTask.id ? editingTask : undefined} // Pass undefined if it's a new task template
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </div>
    );
}
