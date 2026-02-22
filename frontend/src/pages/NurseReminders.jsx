
import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Bell, Clock, CheckCircle, Plus } from 'lucide-react';

const API_URL = "http://localhost:8000/api";

const NurseReminders = () => {
    const [task, setTask] = useState("");
    const [delay, setDelay] = useState("");
    const [activeReminders, setActiveReminders] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch active reminders on mount
    React.useEffect(() => {
        const fetchReminders = async () => {
            try {
                const res = await axios.get(`${API_URL}/scheduler/jobs`);
                setActiveReminders(res.data);
            } catch (error) {
                console.error("Failed to fetch reminders:", error);
            }
        };
        fetchReminders();

        // Poll every 10 seconds to keep updated
        const interval = setInterval(fetchReminders, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleSetReminder = async (presetTask = null, presetDelay = null) => {
        const taskName = presetTask || task;
        const delayMins = presetDelay || delay;

        if (!taskName || !delayMins) return;

        setLoading(true);
        try {
            const response = await axios.post(`${API_URL}/reminders`, {
                task: taskName,
                delay_minutes: parseInt(delayMins)
            });

            // Add to local list for UI feedback
            const newReminder = {
                id: Date.now(),
                task: taskName,
                time: new Date(Date.now() + delayMins * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                status: 'Scheduled'
            };
            setActiveReminders(prev => [newReminder, ...prev]);
            setTask("");
            setDelay("");
        } catch (error) {
            console.error("Error setting reminder:", error);
            alert("Failed to set reminder.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                    <Bell className="w-8 h-8 text-indigo-600" />
                    Smart Nurse Timer
                </h1>
                <p className="text-gray-500 mt-2">Set critical reminders that trigger loud alerts on your phone.</p>
            </header>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Create Reminder Card */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-indigo-500" />
                        New Reminder
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Task Name</label>
                            <input
                                type="text"
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="e.g., Check IV for Room 302"
                                value={task}
                                onChange={(e) => setTask(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Delay (Minutes)</label>
                            <input
                                type="number"
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="15"
                                value={delay}
                                onChange={(e) => setDelay(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={() => handleSetReminder()}
                            disabled={loading || !task || !delay}
                            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
                        >
                            {loading ? "Scheduling..." : "Set Alarm 🔔"}
                        </button>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-100">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Presets</p>
                        <div className="grid grid-cols-2 gap-2">
                            <button onClick={() => handleSetReminder("Check IV", 15)} className="text-xs bg-gray-50 hover:bg-indigo-50 text-gray-700 px-3 py-2 rounded border border-gray-200 transition text-left">
                                💉 Check IV (15m)
                            </button>
                            <button onClick={() => handleSetReminder("Vitals Check", 60)} className="text-xs bg-gray-50 hover:bg-indigo-50 text-gray-700 px-3 py-2 rounded border border-gray-200 transition text-left">
                                🌡️ Vitals (1h)
                            </button>
                            <button onClick={() => handleSetReminder("Pain Re-assessment", 30)} className="text-xs bg-gray-50 hover:bg-indigo-50 text-gray-700 px-3 py-2 rounded border border-gray-200 transition text-left">
                                💊 Pain Check (30m)
                            </button>
                            <button onClick={() => handleSetReminder("Turn Patient", 120)} className="text-xs bg-gray-50 hover:bg-indigo-50 text-gray-700 px-3 py-2 rounded border border-gray-200 transition text-left">
                                🔄 Turn Patient (2h)
                            </button>
                        </div>
                    </div>
                </div>

                {/* Active Reminders List */}
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                    <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-500" />
                        Active Timers
                    </h2>

                    {activeReminders.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">
                            <Bell className="w-12 h-12 mx-auto mb-2 opacity-20" />
                            <p>No active timers set.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {activeReminders.map((reminder) => (
                                <motion.div
                                    key={reminder.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex justify-between items-center"
                                >
                                    <div>
                                        <p className="font-medium text-gray-800">{reminder.task}</p>
                                        <p className="text-xs text-gray-500">Alert at {reminder.time}</p>
                                    </div>
                                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">
                                        {reminder.status || 'Scheduled'}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl mt-6">
                <div className="flex items-start gap-4">
                    <div className="bg-blue-100 p-3 rounded-full shrink-0">
                        <Bell className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="space-y-3">
                        <h3 className="font-bold text-blue-900 text-lg">📱 How to Setup on Phone</h3>
                        <p className="text-blue-800 text-sm leading-relaxed">
                            Receive real-time critical alerts on your mobile device.
                        </p>
                        <ul className="text-blue-900 text-sm space-y-2 list-none bg-white/50 p-4 rounded-lg border border-blue-100">
                            <li className="flex items-start gap-2">
                                <span className="font-bold">1.</span>
                                <span>Install the <strong>ntfy</strong> app (iOS/Android).</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="font-bold">2.</span>
                                <span>Click '<strong>+</strong>' to subscribe to a topic.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="font-bold">3.</span>
                                <span>Enter topic name: <strong>learnathon_alert_system</strong>.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="font-bold text-red-500">4.</span>
                                <span>Set Priority to <strong>'Min priority: High'</strong> to ensure loud alerts.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NurseReminders;
