-- ============================================
-- FIX DATABASE SCHEMA
-- Repair missing columns for Projects table
-- ============================================

-- 1. Add user_id column to projects if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'user_id') THEN
        ALTER TABLE projects ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        
        -- Optional: If you have existing projects, you might want to assign them to a default user or make column nullable initially
        -- For strict RLS, it's better to be non-nullable if possible, but for migration safety we leave it nullable then enforce later if needed.
    END IF;
END $$;

-- 2. Verify and refresh schema cache
NOTIFY pgrst, 'reload schema';

-- 3. Re-apply RLS policies just in case (optional but safe)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Policy: Users can insert own projects
DROP POLICY IF EXISTS "Users can insert own projects" ON projects;
CREATE POLICY "Users can insert own projects" 
ON projects FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can view own projects
DROP POLICY IF EXISTS "Users can view own projects" ON projects;
CREATE POLICY "Users can view own projects" 
ON projects FOR SELECT 
USING (auth.uid() = user_id);

-- ============================================
-- INSTRUCTIONS:
-- 1. Copy this entire script.
-- 2. Go to Supabase Dashboard > SQL Editor.
-- 3. Paste and Run.
-- ============================================
