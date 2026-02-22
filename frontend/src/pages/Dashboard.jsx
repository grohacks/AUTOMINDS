import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, FileText, AlertTriangle, Activity } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [alerts, setAlerts] = useState([]);
    const [stats, setStats] = useState({
        totalPatients: 0,
        activeAlerts: 0,
        recentNotes: 0
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const [patientsRes, alertsRes] = await Promise.all([
                    axios.get('http://localhost:8000/patients', {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    axios.get('http://localhost:8000/alerts', {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                ]);

                setAlerts(alertsRes.data);
                setStats({
                    totalPatients: patientsRes.data.length,
                    activeAlerts: alertsRes.data.length,
                    recentNotes: 5 // Mock
                });
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            }
        };
        fetchData();
    }, []);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    const cards = [
        { title: 'Total Patients', value: stats.totalPatients, icon: <Users size={24} />, color: 'bg-gradient-to-r from-blue-500 to-blue-600' },
        { title: 'Active Alerts', value: stats.activeAlerts, icon: <AlertTriangle size={24} />, color: 'bg-gradient-to-r from-red-500 to-red-600' },
        { title: 'Recent Notes', value: stats.recentNotes, icon: <FileText size={24} />, color: 'bg-gradient-to-r from-green-500 to-green-600' },
        { title: 'Shift Status', value: 'Active', icon: <Activity size={24} />, color: 'bg-gradient-to-r from-purple-500 to-purple-600' },
    ];

    return (
        <div className="p-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
                <p className="text-slate-500">Welcome back, {user?.email}</p>
            </motion.div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
            >
                {cards.map((card, index) => (
                    <motion.div
                        key={index}
                        variants={item}
                        whileHover={{ scale: 1.03, y: -5 }}
                        className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between cursor-pointer hover:shadow-lg transition-shadow duration-300"
                    >
                        <div>
                            <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">{card.title}</p>
                            <h3 className="text-3xl font-bold text-slate-800 mt-2">{card.value}</h3>
                        </div>
                        <div className={`${card.color} text-white p-4 rounded-xl shadow-lg shadow-blue-500/10`}>
                            {card.icon}
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white p-6 rounded-xl shadow-sm border border-slate-100"
                >
                    <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Activity className="text-blue-500" size={20} /> Recent Activity
                    </h3>
                    <div className="space-y-4">
                        {[1, 2, 3].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 + (i * 0.1) }}
                                className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer border-b border-slate-50 last:border-0 group"
                            >
                                <div className="bg-blue-50 text-blue-600 p-2 rounded-full group-hover:bg-blue-100 group-hover:scale-110 transition-all">
                                    <FileText size={16} />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">Clinical Note Added</h4>
                                    <p className="text-xs text-slate-500">Patient John Doe • 2 hours ago</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white p-6 rounded-xl shadow-sm border border-slate-100"
                >
                    <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <AlertTriangle className="text-red-500" size={20} /> High Risk Patients
                    </h3>
                    <div className="space-y-4">
                        {alerts.length === 0 ? (
                            <p className="text-slate-500 text-sm italic">No active high risk alerts.</p>
                        ) : (
                            alerts.map((alert, index) => (
                                <motion.div
                                    key={alert.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.6 + (index * 0.1) }}
                                    className="flex items-center gap-4 p-3 bg-red-50 rounded-lg border border-red-100 hover:shadow-md transition-shadow"
                                >
                                    <div className="bg-white p-2 rounded-full text-red-500 shadow-sm">
                                        <AlertTriangle size={16} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-red-900 text-sm">
                                            {alert.patient ? alert.patient.full_name : `Patient #${alert.patient_id}`}
                                        </h4>
                                        <p className="text-xs text-red-700">{alert.alert_message}</p>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => navigate(`/patients/${alert.patient_id}`)}
                                        className="ml-auto text-xs bg-white text-red-600 px-3 py-1.5 rounded-lg shadow-sm border border-red-100 hover:bg-red-50 font-medium"
                                    >
                                        View
                                    </motion.button>
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
