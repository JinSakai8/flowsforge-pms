# DIRECTIVE: Authentication System

## 1. OBJECTIVE
Implement a secure authentication system using Supabase Auth.
Users must log in to access the application. Unauthenticated users are redirected to the Login page.

## 2. COMPONENT ARCHITECTURE
- **AuthProvider (`src/contexts/AuthContext.tsx`):**
  - Manage global auth state (`session`, `user`, `loading`).
  - Use `supabase.auth.onAuthStateChange` to listen for session updates.
  - Provide `signOut` method.

- **ProtectedRoute (`src/components/ProtectedRoute.tsx`):**
  - A wrapper component.
  - If `loading` -> Show a loading spinner (centered).
  - If `!session` -> Redirect to `/login`.
  - If `session` -> Render children (dashboard).

- **LoginPage (`src/pages/Login.tsx`):**
  - Clean UI with Email/Password fields.
  - Use Supabase `signInWithPassword`.
  - Handle errors gracefully (show error message in red).
  - "Magic Link" is optional, stick to Email/Password for now.

## 3. ROUTING RULES
- `/login` -> Public access.
- `/` (Root) -> Protected (redirects to dashboard or login).
- Use `react-router-dom` for navigation.

## 4. STYLE GUIDE
- Use Tailwind CSS.
- Center the login card on the screen (`min-h-screen flex items-center justify-center`).
- Dark mode aesthetics (slate-900 background, slate-800 cards).