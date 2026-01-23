-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- FlowsForge PMS - Database Security Setup
-- ============================================
-- 
-- UWAGA: Uruchom ten skrypt w Supabase SQL Editor
-- Dashboard > SQL Editor > New Query > Wklej i wykonaj
-- ============================================

-- 1. WŁĄCZ ROW LEVEL SECURITY NA TABELACH
-- ============================================

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 2. USUŃ STARE POLITYKI (jeśli istnieją)
-- ============================================

DROP POLICY IF EXISTS "Users can view own projects" ON projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;

DROP POLICY IF EXISTS "Users can view tasks from own projects" ON tasks;
DROP POLICY IF EXISTS "Users can insert tasks to own projects" ON tasks;
DROP POLICY IF EXISTS "Users can update tasks in own projects" ON tasks;
DROP POLICY IF EXISTS "Users can delete tasks from own projects" ON tasks;

-- 3. POLITYKI DLA TABELI PROJECTS
-- ============================================

-- Pozwól użytkownikom widzieć tylko własne projekty
CREATE POLICY "Users can view own projects" 
ON projects FOR SELECT 
USING (auth.uid() = user_id);

-- Pozwól użytkownikom tworzyć projekty (z automatycznym user_id)
CREATE POLICY "Users can insert own projects" 
ON projects FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Pozwól użytkownikom aktualizować tylko własne projekty
CREATE POLICY "Users can update own projects" 
ON projects FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Pozwól użytkownikom usuwać tylko własne projekty
CREATE POLICY "Users can delete own projects" 
ON projects FOR DELETE 
USING (auth.uid() = user_id);

-- 4. POLITYKI DLA TABELI TASKS
-- ============================================

-- Pozwól użytkownikom widzieć zadania tylko ze swoich projektów
CREATE POLICY "Users can view tasks from own projects" 
ON tasks FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- Pozwól użytkownikom dodawać zadania tylko do swoich projektów
CREATE POLICY "Users can insert tasks to own projects" 
ON tasks FOR INSERT 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- Pozwól użytkownikom aktualizować zadania tylko w swoich projektach
CREATE POLICY "Users can update tasks in own projects" 
ON tasks FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- Pozwól użytkownikom usuwać zadania tylko ze swoich projektów
CREATE POLICY "Users can delete tasks from own projects" 
ON tasks FOR DELETE 
USING (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- 5. WERYFIKACJA
-- ============================================

-- Sprawdź czy RLS jest włączony
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('projects', 'tasks');

-- Powinno zwrócić:
--  tablename  | rowsecurity 
-- ------------+-------------
--  projects   | t
--  tasks      | t

-- Sprawdź polityki
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('projects', 'tasks')
ORDER BY tablename, policyname;

-- ============================================
-- GOTOWE! RLS jest teraz aktywny
-- ============================================
