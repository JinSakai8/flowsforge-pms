import { supabase } from '../supabase';

export interface Comment {
    id: string;
    task_id: string;
    user_id: string;
    content: string;
    created_at: string;
    user_email?: string; // We might want to join with users or mock it
}

export const getCommentsConfig = async (taskId: string): Promise<Comment[]> => {
    // Note: To get user email, we rely on Supabase returning linked user data if relations exist, 
    // OR we just show "User". Since we don't have a public profiles table in this simplified schema,
    // we might need to rely on metadata or just show "Użytkownik".
    // Let's assume (for now) we just fetch comments.
    const { data, error } = await supabase
        .from('task_comments')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
};

export const addComment = async ({ taskId, content }: { taskId: string; content: string }): Promise<Comment> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
        .from('task_comments')
        .insert([{
            task_id: taskId,
            content,
            user_id: user.id
        }])
        .select()
        .single();

    if (error) throw error;
    return data;
};
