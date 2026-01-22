
import Timeline, { TimelineGroup, TimelineItem } from 'react-calendar-timeline';
import 'react-calendar-timeline/dist/style.css';
import moment from 'moment';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProjects } from '../lib/api/projects';
import { getAllTasks, updateTask } from '../lib/api/tasks';
import { useState } from 'react';
import TaskModal from '../components/Tasks/TaskModal';

// Custom styles for dark mode
import './Timeline.css';

export default function TimelinePage() {
    const queryClient = useQueryClient();
    const [selectedTask, setSelectedTask] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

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
    const groups: TimelineGroup[] = (projects || []).map(p => ({
        id: p.id,
        title: p.title,
        tip: p.status
    }));

    const items: TimelineItem[] = (tasks || [])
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
                <h1 className="text-3xl font-bold text-slate-100 mb-8">Harmonogram</h1>

                <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden p-4">
                    {groups.length > 0 ? (
                        <Timeline
                            groups={groups}
                            items={items}
                            defaultTimeStart={moment().add(-12, 'hour')}
                            defaultTimeEnd={moment().add(12, 'hour')}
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
