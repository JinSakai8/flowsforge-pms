import { supabase } from '../supabase';

export interface Resource {
    id: string;
    name: string;
    role: string;
    hourly_rate: number;
    capacity_per_day: number;
    created_at?: string;
    user_id?: string;
}

export interface ResourceAssignment {
    task_id: string;
    resource_id: string;
    allocated_hours: number;
    assigned_at?: string;
    resource?: Resource;
    task?: {
        id: string;
        title: string;
        start_date: string;
        end_date: string;
        status: string;
    };
}

// --- Resources CRUD ---

export const getResources = async (): Promise<Resource[]> => {
    const { data, error } = await supabase
        .from('resources')
        .select('*')
        .order('name');

    if (error) throw error;
    return data || [];
};

export const createResource = async (resource: Omit<Resource, 'id' | 'created_at' | 'user_id'>): Promise<Resource> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
        .from('resources')
        .insert([{ ...resource, user_id: user.id }])
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const updateResource = async ({ id, updates }: { id: string; updates: Partial<Resource> }): Promise<Resource> => {
    const { data, error } = await supabase
        .from('resources')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const deleteResource = async (id: string): Promise<void> => {
    // Check if resource is assigned to any task
    const { count, error: countError } = await supabase
        .from('task_assignments')
        .select('*', { count: 'exact', head: true })
        .eq('resource_id', id);

    if (countError) throw countError;
    if (count && count > 0) throw new Error('Nie można usunąć zasobu przypisanego do zadań.');

    const { error } = await supabase
        .from('resources')
        .delete()
        .eq('id', id);

    if (error) throw error;
};

// --- Assignments ---

export const getAssignmentsByTask = async (taskId: string): Promise<ResourceAssignment[]> => {
    const { data, error } = await supabase
        .from('task_assignments')
        .select(`
            *,
            resource:resources(*)
        `)
        .eq('task_id', taskId);

    if (error) throw error;
    return data || [];
};

export const assignResource = async ({ taskId, resourceId, allocatedHours }: { taskId: string; resourceId: string; allocatedHours: number }): Promise<ResourceAssignment> => {
    const { data, error } = await supabase
        .from('task_assignments')
        .upsert([{
            task_id: taskId,
            resource_id: resourceId,
            allocated_hours: allocatedHours
        }])
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const removeAssignment = async ({ taskId, resourceId }: { taskId: string; resourceId: string }): Promise<void> => {
    const { error } = await supabase
        .from('task_assignments')
        .delete()
        .eq('task_id', taskId)
        .eq('resource_id', resourceId);

    if (error) throw error;
};

export const getWorkload = async (): Promise<ResourceAssignment[]> => {
    // Fetch all assignments for tasks that are NOT done
    const { data, error } = await supabase
        .from('task_assignments')
        .select(`
            *,
            resource:resources(*),
            task:tasks!inner(id, title, start_date, end_date, status)
        `)
        .neq('task.status', 'done');

    if (error) throw error;
    return data || [];
};
