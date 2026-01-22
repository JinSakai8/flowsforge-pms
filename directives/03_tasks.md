# DIRECTIVE: Tasks Management Module

## 1. OBJECTIVE
Implement a robust Task management system.
Tasks are the atomic units of work and MUST belong to a Project.

## 2. DATA SCHEMA (Reference)
Table: `tasks`
- `id` (uuid, PK)
- `project_id` (uuid, FK to projects, NOT NULL)
- `title` (text, required)
- `status` (text: 'todo', 'in_progress', 'review', 'done')
- `priority` (text: 'low', 'medium', 'high', 'critical')
- `start_date` (datetime)
- `end_date` (datetime) - CRITICAL for Gantt Chart later
- `assigned_to` (text, optional)

## 3. UI COMPONENTS
- **ProjectTasks (`src/components/Tasks/ProjectTasks.tsx`):**
  - Embedded inside `ProjectDetails`.
  - View Modes: [List] and [Board] (Kanban).
  - **List View:** Table with columns (Title, Status, Priority, Due Date, Actions).
  - **Board View:** Columns by Status. Drag & Drop is nice-to-have (use `dnd-kit` if implementing), otherwise simple dropdown to change status.

- **TaskModal (`src/components/Tasks/TaskModal.tsx`):**
  - Create/Edit task.
  - **Critical:** When creating a task, `project_id` must be pre-filled based on the current project. User should NOT manually select project if they are already inside one.

## 4. BUSINESS LOGIC
- **Validation:** Task cannot exist without a Project.
- **Dates:** `end_date` cannot be before `start_date`.
- **Status Colors:**
  - Todo: Slate/Gray
  - In Progress: Blue
  - Review: Orange/Yellow
  - Done: Emerald/Green

## 5. INTERACTION RULES
- Clicking a task opens the Edit Modal.
- Deleting a task requires confirmation.