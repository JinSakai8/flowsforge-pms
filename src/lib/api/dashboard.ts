
import { supabase } from '../supabase';

export interface DashboardStats {
    activeProjects: number;
    pendingTasks: number;
    completedTasks: number;
    urgentTasks: number;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Parallel queries for stats
    const [activeProjects, pendingTasks, completedTasks, urgentTasks] = await Promise.all([
        supabase.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).in('status', ['todo', 'in_progress']),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'done'),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('priority', 'critical').neq('status', 'done'),
    ]);

    return {
        activeProjects: activeProjects.count || 0,
        pendingTasks: pendingTasks.count || 0,
        completedTasks: completedTasks.count || 0,
        urgentTasks: urgentTasks.count || 0,
    };
};
