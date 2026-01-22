# DIRECTIVE: Timeline & Gantt Chart Module

## 1. OBJECTIVE
Implement a visual Gantt Chart/Timeline view using `react-calendar-timeline`.
This view allows users to see Tasks distributed over time, grouped by Project.

## 2. EXTERNAL LIBRARIES
- `react-calendar-timeline` (Core visualization)
- `date-fns` (Date manipulation)
- `lucide-react` (Icons)

## 3. DATA MAPPING (CRITICAL)
The library requires two specific arrays: `groups` and `items`.

### A. Groups (Projects)
Map `projects` from Supabase to `groups`:
- `id`: project.id
- `title`: project.title
- `tip`: project.status

### B. Items (Tasks)
Map `tasks` from Supabase to `items`:
- `id`: task.id
- `group`: task.project_id (This links the task to the project row)
- `title`: task.title
- `start_time`: moment(task.start_date) OR new Date(task.start_date)
- `end_time`: moment(task.end_date) OR new Date(task.end_date)
- `canMove`: true (allow drag & drop)
- `canResize`: true (allow resizing duration)
- `itemProps`: { style: { background: [color based on status] } }

## 4. UI COMPONENTS
- **TimelineView (`src/pages/Timeline.tsx`):**
  - Full-width container.
  - Toolbar at top: [Zoom In] [Zoom Out] [Today].
  - Legend for colors (Todo, In Progress, etc.).

## 5. INTERACTION LOGIC
- **OnItemMove / OnItemResize:**
  - When user drags a task, update `start_date` and `end_date` in Supabase immediately.
  - Use Optimistic UI (update screen first, then send API request).
- **OnItemClick:**
  - Open the `TaskModal` (reused from Directive 03) to edit details.

## 6. STYLING REQUIREMENTS
- Import default styles: `import 'react-calendar-timeline/lib/Timeline.css'` in the component.
- Override CSS to match Tailwind dark theme (slate-900 background, slate-100 text).