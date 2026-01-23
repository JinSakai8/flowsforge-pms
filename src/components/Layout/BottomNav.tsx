import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, CalendarClock, Users, CheckSquare } from 'lucide-react';

export default function BottomNav() {
    const navItems = [
        { to: '/', icon: <LayoutDashboard size={24} />, label: 'Dash' },
        { to: '/projects', icon: <FolderKanban size={24} />, label: 'Proj' },
        { to: '/tasks', icon: <CheckSquare size={24} />, label: 'Zadania' },
        // On mobile, maybe hide some less critical items in "More" menu or show 4-5 items max
        { to: '/timeline', icon: <CalendarClock size={24} />, label: 'Plan' },
        { to: '/resources', icon: <Users size={24} />, label: 'Zasoby' },
    ];

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 pb-safe z-50">
            <div className="flex justify-around items-center h-16 px-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-teal-400' : 'text-slate-500'
                            }`
                        }
                    >
                        {item.icon}
                        <span className="text-[10px] font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </div>
        </nav>
    );
}
