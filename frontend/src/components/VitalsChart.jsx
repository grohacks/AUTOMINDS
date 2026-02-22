
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VitalsChart = ({ patientId }) => {
    const [vitals, setVitals] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newVital, setNewVital] = useState({ vital_type: 'Heart Rate', value: '' });

    const vitalTypes = [
        "Heart Rate", "BP Systolic", "BP Diastolic", "Temperature", "O2 Saturation", "Respiratory Rate"
    ];

    useEffect(() => {
        fetchVitals();
    }, [patientId]);

    const fetchVitals = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/vitals/${patientId}`);
            setVitals(res.data);
        } catch (err) {
            console.error("Failed to fetch vitals", err);
        }
    };

    const handleAddVital = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8000/vitals', {
                patient_id: patientId,
                vital_type: newVital.vital_type,
                value: parseFloat(newVital.value)
            });
            setNewVital({ vital_type: 'Heart Rate', value: '' });
            setIsAdding(false);
            fetchVitals();
        } catch (err) {
            console.error(err);
        }
    };

    // Process data for chart
    const chartData = vitals.map(v => ({
        date: new Date(v.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        value: v.value,
        vital_type: v.vital_type,
        timestamp: new Date(v.recorded_at).getTime()
    })).sort((a, b) => a.timestamp - b.timestamp);

    // Filter for specific vital type if we want separate lines, 
    // but for now let's just show Heart Rate as default or all?
    // Showing all on one chart with different scales might be messy.
    // Let's filter by the selected type in the "Add" dropdown for visualization? 
    // Or simpler: Just show Heart Rate and BP for now.

    // Better: Group by type
    const groupedData = {};
    chartData.forEach(d => {
        if (!groupedData[d.date]) groupedData[d.date] = { date: d.date };
        groupedData[d.date][d.type] = d.value;
    });
    const formattedData = Object.values(groupedData);

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Activity className="text-pink-500" size={20} /> Vitals Trends
                </h2>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
                >
                    {isAdding ? <X size={20} /> : <Plus size={20} />}
                </button>
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleAddVital}
                        className="mb-6 flex gap-3 bg-slate-50 p-4 rounded-lg"
                    >
                        <select
                            className="input-field"
                            value={newVital.vital_type}
                            onChange={e => setNewVital({ ...newVital, vital_type: e.target.value })}
                        >
                            {vitalTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <input
                            type="number"
                            step="0.1"
                            placeholder="Value"
                            className="input-field"
                            value={newVital.value}
                            onChange={e => setNewVital({ ...newVital, value: e.target.value })}
                            required
                        />
                        <button type="submit" className="btn-primary whitespace-nowrap bg-pink-600 hover:bg-pink-700">Add</button>
                    </motion.form>
                )}
            </AnimatePresence>

            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={formattedData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                        <YAxis stroke="#94a3b8" fontSize={12} />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="Heart Rate" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} connectNulls />
                        <Line type="monotone" dataKey="BP Systolic" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} connectNulls />
                        <Line type="monotone" dataKey="BP Diastolic" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} connectNulls />
                        <Line type="monotone" dataKey="Temperature" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} connectNulls />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default VitalsChart;
