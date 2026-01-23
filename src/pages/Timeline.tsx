
import Timeline from 'react-calendar-timeline';
import 'react-calendar-timeline/dist/style.css';
import moment from 'moment';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProjects } from '../lib/api/projects';
import { getAllTasks, updateTask, type Task } from '../lib/api/tasks';
import { useState } from 'react';
import TaskModal from '../components/Tasks/TaskModal';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Custom styles for dark mode
import './Timeline.css';

export default function TimelinePage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Timeline view state (controlled)
    const [visibleTimeStart, setVisibleTimeStart] = useState<number>(moment().add(-12, 'hour').valueOf());
    const [visibleTimeEnd, setVisibleTimeEnd] = useState<number>(moment().add(12, 'hour').valueOf());

    const handleTimeChange = (visibleTimeStart: number, visibleTimeEnd: number) => {
        setVisibleTimeStart(visibleTimeStart);
        setVisibleTimeEnd(visibleTimeEnd);
    };

    const { data: projects, isLoading: loadingProjects } = useQuery({
        queryKey: ['projects'],
        queryFn: getProjects,
    });

    const { data: tasks, isLoading: loadingTasks } = useQuery({
        queryKey: ['tasks', 'all'],
        queryFn: getAllTasks,
    });

    const updateTaskMutation = useMutation({
        mutationFn: updateTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        }
    });

    const handleItemMove = (itemId: number, dragTime: number, newGroupOrder: number) => {
        const task = tasks?.find(t => t.id === String(itemId));
        const project = projects?.[newGroupOrder];

        if (!task || !project) return;

        // Calculate new end time based on duration
        const duration = moment(task.end_date).diff(moment(task.start_date));
        const newStartTime = moment(dragTime);
        const newEndTime = moment(dragTime).add(duration);

        updateTaskMutation.mutate({
            id: String(itemId),
            updates: {
                project_id: project.id,
                start_date: newStartTime.toISOString(),
                end_date: newEndTime.toISOString(),
            }
        });
    };

    const handleItemResize = (itemId: number, time: number, edge: 'left' | 'right') => {
        const task = tasks?.find(t => t.id === String(itemId));
        if (!task) return;

        if (edge === 'left') {
            updateTaskMutation.mutate({
                id: String(itemId),
                updates: { start_date: moment(time).toISOString() }
            });
        } else {
            updateTaskMutation.mutate({
                id: String(itemId),
                updates: { end_date: moment(time).toISOString() }
            });
        }
    };

    const handleItemSelect = (itemId: number) => {
        const task = tasks?.find(t => t.id === String(itemId));
        if (task) {
            setSelectedTask(task);
            setIsModalOpen(true);
        }
    };

    if (loadingProjects || loadingTasks) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-400"></div>
            </div>
        );
    }

    // Transform data for default timeline
    const groups = (projects || []).map(p => ({
        id: p.id,
        title: p.title,
        tip: p.status
    }));

    const items = (tasks || [])
        .filter(t => t.start_date && t.end_date)
        .map(t => ({
            id: t.id,
            group: t.project_id,
            title: t.title,
            start_time: moment(t.start_date),
            end_time: moment(t.end_date),
            canMove: true,
            canResize: true,
            canChangeGroup: true,
            itemProps: {
                style: {
                    background: t.status === 'done' ? '#10b981' : t.status === 'in_progress' ? '#3b82f6' : '#64748b',
                    border: 'none',
                    borderRadius: '4px'
                }
            }
        }));

    return (
        <div className="min-h-screen bg-slate-950 p-8">
            <div className="max-w-[1920px] mx-auto">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
                >
                    <ArrowLeft size={16} /> Wróć do Dashboardu
                </button>

                <h1 className="text-3xl font-bold text-slate-100 mb-8">Harmonogram</h1>

                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden p-4">
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex gap-2">
                            <button
                                onClick={() => {
                                    const span = visibleTimeEnd - visibleTimeStart;
                                    const newStart = moment().valueOf() - (span / 2);
                                    const newEnd = moment().valueOf() + (span / 2);
                                    setVisibleTimeStart(newStart);
                                    setVisibleTimeEnd(newEnd);
                                }}
                                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition-colors text-sm"
                            >
                                Dzisiaj
                            </button>
                            <button
                                onClick={() => {
                                    const span = visibleTimeEnd - visibleTimeStart;
                                    const center = visibleTimeStart + (span / 2);
                                    const newSpan = span * 0.8; // Zoom in
                                    setVisibleTimeStart(center - (newSpan / 2));
                                    setVisibleTimeEnd(center + (newSpan / 2));
                                }}
                                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition-colors text-sm"
                            >
                                Pokaż mniej (Zoom In)
                            </button>
                            <button
                                onClick={() => {
                                    const span = visibleTimeEnd - visibleTimeStart;
                                    const center = visibleTimeStart + (span / 2);
                                    const newSpan = span * 1.25; // Zoom out
                                    setVisibleTimeStart(center - (newSpan / 2));
                                    setVisibleTimeEnd(center + (newSpan / 2));
                                }}
                                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition-colors text-sm"
                            >
                                Pokaż więcej (Zoom Out)
                            </button>
                        </div>

                        <div className="flex items-center gap-4 text-xs">
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-[#3b82f6]"></span>
                                <span className="text-slate-400">W Trakcie</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-[#10b981]"></span>
                                <span className="text-slate-400">Zrobione</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-[#64748b]"></span>
                                <span className="text-slate-400">Inne</span>
                            </div>
                        </div>
                    </div>

                    {groups.length > 0 ? (
                        <Timeline
                            groups={groups}
                            items={items}
                            visibleTimeStart={visibleTimeStart}
                            visibleTimeEnd={visibleTimeEnd}
                            onTimeChange={handleTimeChange}
                            lineHeight={50}
                            itemHeightRatio={0.75}
                            canMove={true}
                            canResize={true}
                            onItemMove={handleItemMove}
                            onItemResize={handleItemResize}
                            onItemSelect={handleItemSelect}
                            sidebarWidth={250}
                        />
                    ) : (
                        <div className="text-center py-10 text-slate-500">
                            Utwórz projekty, aby zobaczyć harmonogram.
                        </div>
                    )}
                </div>
            </div>

            {isModalOpen && selectedTask && (
                <TaskModal
                    projectId={selectedTask.project_id}
                    initialData={selectedTask}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </div>
    );
}
