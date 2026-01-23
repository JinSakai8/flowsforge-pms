# DIRECTIVE: Resource Management Module

## 1. OBJECTIVE
Implement a Resource Management system inspired by Microsoft Project.
Users can define resources (People/Equipment) and assign them to Tasks.
The system must calculate and visualize resource utilization (Workload).

## 2. DATA SCHEMA
Table: `resources`
- `id` (uuid, PK)
- `name` (text, required) - e.g., "John Doe" or "Server Cluster A"
- `role` (text) - e.g., "Developer", "Designer", "Equipment"
- `hourly_rate` (numeric, optional)
- `capacity_per_day` (int, default 8) - max hours/day

Table: `task_assignments` (Junction Table)
- `task_id` (uuid, FK to tasks)
- `resource_id` (uuid, FK to resources)
- `allocated_hours` (int, optional)

## 3. UI COMPONENTS
- **ResourceList (`src/pages/Resources/List.tsx`):**
  - Standard CRUD table.
  - Columns: Name, Role, Rate, Default Capacity.

- **ResourceWorkload (`src/pages/Resources/Workload.tsx`):**
  - **The "MS Project" View.**
  - A visual grid or chart showing resources vs. time.
  - Calculate total hours assigned per resource for active tasks.
  - **Visual Alert:** If assigned hours > capacity, highlight row in RED (Overallocated).

- **AssignmentSelector:**
  - Update the existing `TaskModal` (from directive 03) to include a Multi-Select dropdown for Resources.

## 4. BUSINESS LOGIC
- **Assignment:** A task can have multiple resources.
- **Utilization Formula:** Sum of `allocated_hours` for all tasks active in the current week.
- **Constraint:** Deleting a resource must warn if it's assigned to active tasks.

## 5. INTEGRATION
- Modify `Tasks Module`: Fetch assigned resources when displaying tasks.
- Modify `Timeline`: Optionally show resource names next to Gantt bars.

## 6. DESIGN
- Workload Bar: Use a progress bar style.
  - 0-80% (Green - Safe)
  - 80-100% (Yellow - At Capacity)
  - >100% (Red - Overloaded)