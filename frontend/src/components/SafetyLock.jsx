
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, CheckCircle, AlertOctagon } from 'lucide-react';

const SafetyLock = ({ doc, onUnlock }) => {
    const [isLocked, setIsLocked] = useState(false);
    const [riskType, setRiskType] = useState(null);

    useEffect(() => {
        if (!doc) return;

        const text = (doc.extracted_text || "" + doc.ai_summary || "").toLowerCase();

        // Determine Critical Risk that requires lock
        if (text.includes("fall risk") || text.includes("high risk of fall")) {
            setRiskType("FALL RISK");
            setIsLocked(true);
        } else if (text.includes("suicide") || text.includes("self-harm")) {
            setRiskType("SUICIDE RISK");
            setIsLocked(true);
        } else if (text.includes("sepsis")) {
            setRiskType("SEPSIS PROTOCOL");
            setIsLocked(true);
        } else {
            setIsLocked(false);
            onUnlock(); // Auto unlock if safe
        }
    }, [doc]);

    const handleAcknowledge = () => {
        setIsLocked(false);
        onUnlock();
    };

    if (!isLocked) return null;

    return (
        <div className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            >
                <div className="bg-red-500 p-6 flex flex-col items-center text-white">
                    <AlertOctagon size={48} className="mb-2 animate-bounce" />
                    <h2 className="text-2xl font-bold tracking-tight">SAFETY LOCK ACTIVE</h2>
                    <p className="font-mono opacity-90 mt-1">CRITICAL ACKNOWLEDGEMENT REQUIRED</p>
                </div>

                <div className="p-8 text-center">
                    <p className="text-slate-600 mb-6">
                        This patient is flagged as <strong className="text-red-600 text-lg">{riskType}</strong>.
                        <br />
                        You must actively acknowledge this alert to view the chart.
                    </p>

                    <button
                        onClick={handleAcknowledge}
                        className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                        <CheckCircle />
                        I ACKNOWLEDGE {riskType}
                    </button>
                    <p className="text-[10px] text-slate-400 mt-4">
                        This action is logged for compliance purposes.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default SafetyLock;
