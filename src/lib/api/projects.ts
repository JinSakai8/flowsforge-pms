
import { supabase } from '../supabase';

export interface Project {
    id: string;
    created_at?: string;
    title: string;
    description: string | null;
    status: 'active' | 'completed' | 'archived' | 'on_hold';
    start_date: string | null;
    end_date: string | null;
    client_id?: string | null;
    user_id?: string;
}

export interface CreateProjectDTO {
    title: string;
    description?: string;
    status: 'active' | 'completed' | 'archived' | 'on_hold';
    start_date?: string | null;
    end_date?: string | null;
}

export const getProjects = async (): Promise<Project[]> => {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

export const getProject = async (id: string): Promise<Project> => {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;
    return data;
};

export const createProject = async (project: CreateProjectDTO): Promise<Project> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Clean up undefined values to avoid Supabase errors (Postgres doesn't like undefined)
    const cleanProject = Object.fromEntries(
        Object.entries(project).filter(([_, v]) => v !== undefined)
    );

    console.log('Creating project for user:', user.id, cleanProject);

    const { data, error } = await supabase
        .from('projects')
        .insert([{ ...cleanProject, user_id: user.id }])
        .select()
        .single();

    if (error) {
        console.error('Supabase create project error:', error);
        throw error;
    }

    return data;
};

export const updateProject = async ({ id, updates }: { id: string; updates: Partial<CreateProjectDTO> }): Promise<Project> => {
    const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const deleteProject = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

    if (error) throw error;
};
