
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingDown, TrendingUp, X } from 'lucide-react';

const TrendAlert = ({ currentDoc, historyDocs = [] }) => {
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        if (!currentDoc) return;

        // Mock Trend Logic (In real app, compare currentDoc vitals vs history)
        const newAlerts = [];
        const text = (currentDoc.extracted_text || "").toLowerCase();

        // 1. Detect BP Hike
        if (text.includes('180/') || text.includes('hypertensive')) {
            newAlerts.push({
                id: Date.now() + 1,
                type: 'warning',
                title: 'Acute BP Spike',
                msg: 'Systolic BP > 180 detected. +30mmHg vs History.',
                icon: <TrendingUp size={18} />
            });
        }

        // 2. Detect O2 Drop
        if (text.includes('hypoxia') || text.includes('92%') || text.includes('desaturation')) {
            newAlerts.push({
                id: Date.now() + 2,
                type: 'critical',
                title: 'Desaturation Alert',
                msg: 'O2 Sat dropped below 92%. Trend is deteriorating.',
                icon: <TrendingDown size={18} />
            });
        }

        setAlerts(newAlerts);

    }, [currentDoc]);

    const removeAlert = (id) => {
        setAlerts(prev => prev.filter(a => a.id !== id));
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
            <AnimatePresence>
                {alerts.map(alert => (
                    <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 50 }}
                        className={`p-4 rounded-lg shadow-2xl border-l-4 flex items-start gap-3 w-80 backdrop-blur-sm
                            ${alert.type === 'critical' ? 'bg-red-900/90 text-white border-red-500' : 'bg-orange-900/90 text-white border-orange-500'}
                        `}
                    >
                        <div className={`mt-1 p-1 rounded-full ${alert.type === 'critical' ? 'bg-red-500' : 'bg-orange-500'}`}>
                            {alert.icon}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-sm">{alert.title}</h4>
                            <p className="text-xs opacity-90 leading-tight mt-1">{alert.msg}</p>
                        </div>
                        <button
                            onClick={() => removeAlert(alert.id)}
                            className="text-white/60 hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default TrendAlert;
