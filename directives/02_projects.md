# DIRECTIVE: Projects Management Module

## 1. OBJECTIVE
Create a complete CRUD (Create, Read, Update, Delete) module for managing Projects.
Projects are the top-level entities in the system.

## 2. DATA SCHEMA (Reference)
Table: `projects`
- `id` (uuid, PK)
- `title` (text, required)
- `description` (text)
- `status` (text: 'active', 'completed', 'archived', 'on_hold')
- `start_date` (date)
- `end_date` (date)
- `client_id` (uuid, FK to clients)

## 3. UI COMPONENTS
- **ProjectsList (`src/pages/Projects/List.tsx`):**
  - Display projects in a grid (Card layout).
  - Each card must show: Title, Status (colored badge), Dates, and "Manage" button.
  - "New Project" button at the top right.

- **ProjectDetails (`src/pages/Projects/Details.tsx`):**
  - Header with Title and Edit/Delete actions.
  - Tabs architecture: [Overview] [Tasks] [Timeline] [Settings].
  - *Note: In this directive, we only build the skeleton and 'Overview' tab.*

- **ProjectForm (`src/components/Projects/ProjectForm.tsx`):**
  - Modal or Drawer for creating/editing projects.
  - Use `react-hook-form` for validation.

## 4. BUSINESS LOGIC
- **Fetching:** Use TanStack Query (`useQuery`) to fetch projects from Supabase.
- **RLS:** Ensure queries handle Row Level Security (user sees only allowed projects).
- **Deletion:** Deleting a project should prompt for confirmation ("Are you sure? This will delete all tasks.").

## 5. DESIGN SYSTEM
- Cards: `bg-slate-800 border-slate-700 hover:border-teal-500/50 transition-all`
- Headings: `text-slate-100 font-bold`
- Text: `text-slate-400`