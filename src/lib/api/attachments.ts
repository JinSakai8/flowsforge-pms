import { supabase } from '../supabase';

export interface Attachment {
    id: string;
    task_id: string;
    user_id: string;
    name: string;
    type: 'link' | 'file' | 'image' | 'figma' | 'github';
    url: string;
    created_at: string;
}

export const getAttachments = async (taskId: string): Promise<Attachment[]> => {
    const { data, error } = await supabase
        .from('task_attachments')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

export const addAttachment = async ({ taskId, name, type, url }: { taskId: string; name: string; type: string; url: string }): Promise<Attachment> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
        .from('task_attachments')
        .insert([{
            task_id: taskId,
            name,
            type,
            url,
            user_id: user.id
        }])
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const deleteAttachment = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('task_attachments')
        .delete()
        .eq('id', id);

    if (error) throw error;
};
