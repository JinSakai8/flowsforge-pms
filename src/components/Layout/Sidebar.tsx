import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, CalendarClock, Users, CheckSquare, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

export default function Sidebar() {
    const { user } = useAuth();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
    };

    const navItems = [
        { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { to: '/projects', icon: <FolderKanban size={20} />, label: 'Projekty' },
        { to: '/tasks', icon: <CheckSquare size={20} />, label: 'Zadania' },
        { to: '/timeline', icon: <CalendarClock size={20} />, label: 'Harmonogram' },
        { to: '/resources', icon: <Users size={20} />, label: 'Zasoby' },
    ];

    return (
        <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 h-screen sticky top-0 shrink-0">
            <div className="p-6 border-b border-slate-800">
                <h1 className="text-xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
                    FlowsForge
                </h1>
                <p className="text-xs text-slate-500 mt-1">Project Management</p>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${isActive
                                ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20 shadow-lg shadow-teal-900/20'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                            }`
                        }
                    >
                        {item.icon}
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs">
                        {user?.email?.[0].toUpperCase()}
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium text-slate-200 truncate">{user?.email}</p>
                        <p className="text-xs text-slate-500">Online</p>
                    </div>
                </div>
                <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                    <LogOut size={16} />
                    Wyloguj się
                </button>
            </div>
        </aside>
    );
}
