
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, Activity, AlertTriangle, Pill, Calendar,
    Search, ChevronRight, BarChart2, CheckCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import RiskRadar from '../components/RiskRadar';
import TrendAlert from '../components/TrendAlert';
import SafetyLock from '../components/SafetyLock';

const DocumentAnalytics = () => {
    const [documents, setDocuments] = useState([]);
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);
    const [isChartLocked, setIsChartLocked] = useState(false);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const res = await axios.get('http://localhost:8000/documents');
            setDocuments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSelectDoc = (doc) => {
        setSelectedDoc(doc);
        setIsScanning(true);
        setAnalysisData(null);
        setIsChartLocked(true); // Default to locked until safety check

        setTimeout(() => {
            setIsScanning(false);
            try {
                if (doc.visualization_data) {
                    const parsedData = JSON.parse(doc.visualization_data);
                    setAnalysisData(parsedData);
                } else {
                    // Fallback
                    setAnalysisData({
                        summary: doc.ai_summary || "No summary available.",
                        vitals: [],
                        medications: [],
                        entities: [],
                        body_parts: [],
                        organs: []
                    });
                }
            } catch (e) {
                console.error("Failed to parse analysis data", e);
                setAnalysisData({
                    summary: "Error parsing visualization data.",
                    vitals: [],
                    medications: [],
                    entities: [],
                    body_parts: [],
                    organs: []
                });
            }
        }, 1500);
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Sidebar is replaced by RiskRadar in general, but let's keep the layout consistent */}

            <main className="flex-1 p-6 overflow-hidden flex flex-col relative">
                <header className="mb-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Clinical Analytics</h1>
                        <p className="text-slate-500 text-sm">AI-Powered Risk Stratification & Insights</p>
                    </div>
                </header>

                <div className="flex flex-1 gap-6 overflow-hidden">
                    {/* LEFT PANEL: RISK RADAR (Replaces simple list) */}
                    <div className="w-1/3 flex flex-col gap-4 overflow-hidden">
                        <RiskRadar documents={documents} onSelectDoc={handleSelectDoc} />

                        {/* Summary Card below Radar */}
                        <div className="bg-blue-900 text-white p-6 rounded-xl relative overflow-hidden hidden lg:block">
                            <div className="relative z-10">
                                <h3 className="font-bold text-lg mb-1">Safety Monitor Active</h3>
                                <p className="text-blue-200 text-sm opacity-80">
                                    AI is scanning 24/7 for Sepsis, Falls, and Deterioration trends.
                                </p>
                            </div>
                            <Activity className="absolute bottom-[-20px] right-[-20px] text-blue-800 opacity-50" size={120} />
                        </div>
                    </div>

                    {/* RIGHT PANEL: ANALYTICS DASHBOARD */}
                    <div className="flex-1 bg-slate-100 rounded-2xl p-2 overflow-y-auto relative">
                        {selectedDoc ? (
                            <div className="h-full relative flex flex-col">
                                {/* Safety Lock Overlay */}
                                <SafetyLock doc={selectedDoc} onUnlock={() => setIsChartLocked(false)} />

                                {/* Global Trend Alerts */}
                                <TrendAlert currentDoc={selectedDoc} />

                                {isScanning ? (
                                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                        <div className="relative">
                                            <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-ping absolute"></div>
                                            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin relative z-10"></div>
                                        </div>
                                        <p className="mt-4 font-mono text-sm animate-pulse">ANALYZING DOCUMENT...</p>
                                    </div>
                                ) : (analysisData && !isChartLocked) && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="flex flex-col gap-6 p-4"
                                    >
                                        {/* 1. KEY METRICS ROW */}
                                        <div className="grid grid-cols-3 gap-4">
                                            <motion.div
                                                initial={{ y: 20, opacity: 0 }}
                                                animate={{ y: 0, opacity: 1 }}
                                                className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
                                            >
                                                <h4 className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">AI Summary</h4>
                                                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                                    {analysisData.summary || "No summary."}
                                                </p>
                                            </motion.div>

                                            <motion.div
                                                initial={{ y: 20, opacity: 0 }}
                                                animate={{ y: 0, opacity: 1 }}
                                                transition={{ delay: 0.1 }}
                                                className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
                                            >
                                                <h4 className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Clinical Entities</h4>
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                    {analysisData.entities && analysisData.entities.length > 0 ? (
                                                        analysisData.entities.slice(0, 5).map((ent, i) => (
                                                            <span key={i} className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-md border border-purple-100 font-medium">
                                                                {ent.text}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-slate-400 text-xs italic">None detected</span>
                                                    )}
                                                </div>
                                            </motion.div>

                                            <motion.div
                                                initial={{ y: 20, opacity: 0 }}
                                                animate={{ y: 0, opacity: 1 }}
                                                transition={{ delay: 0.2 }}
                                                className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
                                            >
                                                <h4 className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Medications</h4>
                                                <ul className="mt-2 space-y-2">
                                                    {analysisData.medications && analysisData.medications.length > 0 ? (
                                                        analysisData.medications.slice(0, 3).map((med, i) => (
                                                            <li key={i} className="flex justify-between items-center text-xs border-b border-slate-50 pb-1 last:border-0">
                                                                <span className="font-bold text-slate-700">{med.name}</span>
                                                                <span className="text-slate-500">{med.dosage}</span>
                                                            </li>
                                                        ))
                                                    ) : (
                                                        <span className="text-slate-400 text-xs italic">No meds found</span>
                                                    )}
                                                </ul>
                                            </motion.div>
                                        </div>

                                        {/* 2. VISUALIZATION ROW */}
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-96">
                                            {/* Vitals Charts */}
                                            <motion.div
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.4 }}
                                                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col"
                                            >
                                                <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
                                                    <Activity className="text-emerald-500" size={20} /> Vitals Trends
                                                </h3>
                                                <div className="flex-1 w-full min-h-0">
                                                    {analysisData.vitals && analysisData.vitals.length > 0 ? (
                                                        <ResponsiveContainer width="100%" height="100%">
                                                            <LineChart data={analysisData.vitals.map((v, i) => ({ name: v.context || i, value: parseFloat(v.value) || 0 }))}>
                                                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                                                <XAxis dataKey="name" fontSize={10} tick={{ fill: '#94a3b8' }} />
                                                                <YAxis fontSize={10} tick={{ fill: '#94a3b8' }} />
                                                                <Tooltip
                                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                                />
                                                                <Line
                                                                    type="monotone"
                                                                    dataKey="value"
                                                                    stroke="#10b981"
                                                                    strokeWidth={3}
                                                                    dot={{ fill: '#10b981', r: 4, strokeWidth: 0 }}
                                                                    activeDot={{ r: 6 }}
                                                                />
                                                            </LineChart>
                                                        </ResponsiveContainer>
                                                    ) : (
                                                        <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                                                            No vital data points extracted
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>

                                            {/* Body Map Placeholder/Removed */}
                                            <div className="flex items-center justify-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-400 text-sm italic">
                                                (Body Visualizer Removed per user request)
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                                <Activity size={64} className="mb-4 text-slate-300" />
                                <p>Select a patient from the Risk Radar to view analysis</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DocumentAnalytics;
