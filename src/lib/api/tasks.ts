
import { supabase } from '../supabase';

export interface Task {
    id: string;
    project_id: string;
    title: string;
    status: 'todo' | 'in_progress' | 'review' | 'done';
    priority: 'low' | 'medium' | 'high' | 'critical';
    start_date: string | null;
    end_date: string | null;
    assigned_to: string | null;
    color?: string | null;
    created_at?: string;
}

export interface CreateTaskDTO {
    project_id: string;
    title: string;
    status: 'todo' | 'in_progress' | 'review' | 'done';
    priority: 'low' | 'medium' | 'high' | 'critical';
    start_date?: string | null;
    end_date?: string | null;
    assigned_to?: string | null;
    color?: string | null;
}

export const getTasksByProject = async (projectId: string): Promise<Task[]> => {
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

export const getAllTasks = async (): Promise<Task[]> => {
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

export const createTask = async (task: CreateTaskDTO): Promise<Task> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
        .from('tasks')
        .insert([task])
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const updateTask = async ({ id, updates }: { id: string; updates: Partial<CreateTaskDTO> }): Promise<Task> => {
    const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const deleteTask = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);


    if (error) throw error;
};

export interface TaskDependency {
    id: string;
    predecessor_id: string;
    successor_id: string;
    type: 'FS' | 'SS' | 'FF' | 'SF';
    predecessor?: Task;
}

export const getTaskDependencies = async (taskId: string): Promise<TaskDependency[]> => {
    const { data, error } = await supabase
        .from('task_dependencies')
        .select(`
            *,
            predecessor:tasks!predecessor_id(*)
        `)
        .eq('successor_id', taskId);

    if (error) throw error;
    return data || [];
};

export const addTaskDependency = async ({ predecessorId, successorId, type }: { predecessorId: string; successorId: string; type: 'FS' | 'SS' | 'FF' | 'SF' }): Promise<TaskDependency> => {
    const { data, error } = await supabase
        .from('task_dependencies')
        .insert([{
            predecessor_id: predecessorId,
            successor_id: successorId,
            type
        }])
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const removeTaskDependency = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('task_dependencies')
        .delete()
        .eq('id', id);

    if (error) throw error;
};
