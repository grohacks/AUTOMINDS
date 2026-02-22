import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Users, FileText, LogOut, Activity, Upload, Bell, Shield, Stethoscope } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
    const { logout, user } = useAuth();
    const navItems = [
        { name: 'Dashboard', path: '/', icon: <Home size={20} /> },
        { name: 'Patients', path: '/patients', icon: <Users size={20} /> },
        { name: 'Upload Documents', path: '/upload', icon: <Upload size={20} /> },
        { name: 'Analytics', path: '/analytics', icon: <Activity size={20} /> },
        { name: 'Shift Report', path: '/report', icon: <FileText size={20} /> },
        { name: 'Reminders', path: '/reminders', icon: <Bell size={20} /> },
    ];

    return (
        <div className="h-screen w-64 bg-slate-900 text-white p-5 flex flex-col fixed left-0 top-0 overflow-y-auto">
            <div className="flex items-center gap-3 mb-10 px-2">
                <Activity className="text-blue-400" size={32} />
                <h1 className="text-xl font-bold tracking-wider">MediAI<span className="text-blue-400">EHR</span></h1>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative overflow-hidden group ${isActive
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute inset-0 bg-blue-600 rounded-xl"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}
                                <span className="relative z-10">{item.icon}</span>
                                <span className="relative z-10 font-medium">{item.name}</span>
                            </>
                        )}
                    </NavLink>
                ))}

                {user?.role === 'admin' && (
                    <NavLink
                        to="/admin"
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative overflow-hidden group ${isActive
                                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <Shield size={20} />
                        <span className="font-medium">Admin Panel</span>
                    </NavLink>
                )}

                {user?.role === 'doctor' && (
                    <NavLink
                        to="/doctor"
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative overflow-hidden group ${isActive
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <Stethoscope size={20} />
                        <span className="font-medium">Doctor's View</span>
                    </NavLink>
                )}
            </nav>

            <div className="mt-auto border-t border-slate-800 pt-4">
                <NavLink
                    to="/profile"
                    className="flex items-center gap-3 px-2 py-2 mb-2 rounded-xl hover:bg-slate-800 transition group"
                >
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold overflow-hidden">
                        {/* Assuming user prop is passed or fetched */}
                        <img
                            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                            alt="User"
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; e.target.parentNode.textContent = 'U' }}
                        />
                    </div>
                    <div>
                        <p className="font-medium text-sm text-white">My Profile</p>
                        <p className="text-xs text-slate-400">View Settings</p>
                    </div>
                </NavLink>

                <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-slate-800 w-full rounded-xl transition-all duration-200"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
