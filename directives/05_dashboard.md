# DIRECTIVE: Main Dashboard (Home)

## 1. OBJECTIVE
Create the landing page (Dashboard) visible immediately after login.
It provides a high-level overview of the system status.

## 2. UI COMPONENTS
- **Welcome Section:**
  - Greeting (e.g., "Welcome back, [User]!").
  - Current Date.

- **Stats Grid (Top Row):**
  - 4 Cards displaying key metrics:
    1. **Active Projects:** Count of projects where status = 'active'.
    2. **Pending Tasks:** Count of tasks where status = 'todo' or 'in_progress'.
    3. **Completed Tasks:** Count of tasks where status = 'done'.
    4. **Urgent:** Count of tasks with priority = 'critical' (highlight in red).

- **Recent Activity (Optional/Phase 2):**
  - Simple list of 5 most recently created/updated tasks.

- **Quick Actions:**
  - Large button: "Create New Project" (links to /projects).
  - Large button: "My Tasks" (links to /tasks).

## 3. BUSINESS LOGIC
- **Data Fetching:**
  - Perform parallel queries to Supabase to get counts.
  - Optimize for performance (use `count` property in Supabase client, don't download all rows just to count them).
  - Handle loading states (skeletons) for cards.

## 4. DESIGN
- Layout: standard 12-column grid or CSS Grid.
- Cards: `bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm`.
- Icons: Use Lucide-React icons for each metric (e.g., `Layout` for projects, `CheckCircle` for tasks, `AlertTriangle` for urgent).