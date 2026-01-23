
import Timeline from 'react-calendar-timeline';
import 'react-calendar-timeline/dist/style.css';
import moment from 'moment';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasksByProject, updateTask, type Task } from '../../lib/api/tasks';
import { useState } from 'react';
import TaskModal from '../Tasks/TaskModal';
import '../../pages/Timeline.css'; // Reusing global timeline styles

interface ProjectTimelineProps {
    projectId: string;
    projectTitle: string;
}

export default function ProjectTimeline({ projectId, projectTitle }: ProjectTimelineProps) {
    const queryClient = useQueryClient();
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Initial time range (last 2 weeks to next 2 weeks relative to now, or based on project dates if I had them easily accessible here, but dynamic is fine)
    const [visibleTimeStart, setVisibleTimeStart] = useState<number>(moment().add(-7, 'day').valueOf());
    const [visibleTimeEnd, setVisibleTimeEnd] = useState<number>(moment().add(14, 'day').valueOf());

    const { data: tasks, isLoading } = useQuery({
        queryKey: ['tasks', projectId],
        queryFn: () => getTasksByProject(projectId),
    });

    const updateTaskMutation = useMutation({
        mutationFn: updateTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
        }
    });

    const handleTimeChange = (visibleTimeStart: number, visibleTimeEnd: number) => {
        setVisibleTimeStart(visibleTimeStart);
        setVisibleTimeEnd(visibleTimeEnd);
    };

    const handleItemMove = (itemId: number, dragTime: number, _newGroupOrder: number) => {
        const task = tasks?.find(t => t.id === String(itemId));
        if (!task) return;

        const duration = moment(task.end_date).diff(moment(task.start_date));
        const newStartTime = moment(dragTime);
        const newEndTime = moment(dragTime).add(duration);

        updateTaskMutation.mutate({
            id: String(itemId),
            updates: {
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

    if (isLoading) {
        return <div className="text-center py-10 text-slate-500">Ładowanie harmonogramu...</div>;
    }

    // Groups: Just one group for the project? Or grouping by status? 
    // Usually Gantt for one project lists tasks as rows. 
    // react-calendar-timeline requires groups.
    // Let's create groups based on Tasks themselves to have one task per row (Gantt style)
    // OR create pseudo-groups like "Tasks" if we want them on one line (not good).
    // Let's make "Status" as groups or just list tasks.
    // Better: List tasks as groups! Wait, if tasks are groups, then items need to belong to these groups.
    // Actually, widespread Gantt practice: Group = Task Row. Item = The bar itself.

    // Let's try grouping by Status for now to match Global Timeline style, OR better:
    // Create a group for each task to show them as a waterfall?
    // User wants "Gantt for project".

    // Let's try to map: Groups = Tasks (Title as Group Title), Items = { id: task.id, group: task.id ... }
    const groups: any[] = (tasks || []).map(t => ({
        id: t.id,
        title: t.title,
        rightTitle: t.assigned_to || '',
    }));

    const items = (tasks || [])
        .filter(t => t.start_date && t.end_date)
        .map(t => ({
            id: t.id,
            group: t.id, // Match group id (Task ID)
            title: t.title,
            start_time: moment(t.start_date),
            end_time: moment(t.end_date),
            canMove: true,
            canResize: true,
            canChangeGroup: false, // Don't allow moving between tasks rows (doesn't make sense if 1:1)
            itemProps: {
                style: {
                    background: t.color || (t.status === 'done' ? '#10b981' : t.status === 'in_progress' ? '#3b82f6' : '#64748b'),
                    border: 'none',
                    borderRadius: '4px'
                }
            }
        }));

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden p-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-100">{projectTitle} - Harmonogram</h3>
                <div className="flex gap-2">
                    <button onClick={() => {
                        const now = moment().valueOf();
                        setVisibleTimeStart(now - 86400000 * 3);
                        setVisibleTimeEnd(now + 86400000 * 3);
                    }} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">Dzisiaj</button>
                    <button onClick={() => {
                        const span = visibleTimeEnd - visibleTimeStart;
                        setVisibleTimeStart(visibleTimeStart + span * 0.1);
                        setVisibleTimeEnd(visibleTimeEnd - span * 0.1);
                    }} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">Zoom +</button>
                    <button onClick={() => {
                        const span = visibleTimeEnd - visibleTimeStart;
                        setVisibleTimeStart(visibleTimeStart - span * 0.1);
                        setVisibleTimeEnd(visibleTimeEnd + span * 0.1);
                    }} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">Zoom -</button>
                </div>
            </div>

            {(tasks && tasks.length > 0) ? (
                <Timeline
                    groups={groups}
                    items={items}
                    visibleTimeStart={visibleTimeStart}
                    visibleTimeEnd={visibleTimeEnd}
                    onTimeChange={handleTimeChange}
                    lineHeight={40}
                    itemHeightRatio={0.6}
                    canMove={true}
                    canResize={true}
                    onItemMove={handleItemMove}
                    onItemResize={handleItemResize}
                    onItemSelect={handleItemSelect}
                    sidebarWidth={250}
                />
            ) : (
                <div className="text-center py-12 text-slate-500 italic">
                    Brak zadań w harmonogramie. Dodaj zadania z datami.
                </div>
            )}

            {isModalOpen && selectedTask && (
                <TaskModal
                    projectId={projectId}
                    initialData={selectedTask}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </div>
    );
}
