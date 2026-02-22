
import React from 'react';
import { AlertTriangle, TrendingUp, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const RiskRadar = ({ documents, onSelectDoc }) => {
    // Helper to calculate risk score (Mock Logic for now)
    const calculateRisk = (doc) => {
        let score = 0;
        const text = (doc.ai_summary + doc.extracted_text).toLowerCase();

        if (text.includes('sepsis') || text.includes('septic')) score += 40;
        if (text.includes('fall') || text.includes('fell')) score += 30;
        if (text.includes('critical') || text.includes('emergency')) score += 20;
        if (doc.ai_risk_level === 'HIGH') score += 25;

        return Math.min(score, 100);
    };

    // Sort documents by risk
    const sortedDocs = [...documents].map(doc => ({
        ...doc,
        riskScore: calculateRisk(doc)
    })).sort((a, b) => b.riskScore - a.riskScore);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                    <Activity className="text-red-500" size={20} />
                    Risk Radar
                </h3>
                <span className="text-xs font-mono text-slate-400">LIVE PRIORITY SORT</span>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
                {sortedDocs.map((doc, idx) => (
                    <motion.div
                        key={doc.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={() => onSelectDoc(doc)}
                        className={`p-4 border-b border-slate-50 cursor-pointer transition-all hover:bg-blue-50 relative group
                            ${doc.riskScore > 75 ? 'bg-red-50/50' : ''}
                        `}
                    >
                        {/* Pulse Effect for High Risk */}
                        {doc.riskScore > 75 && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 animate-pulse" />
                        )}

                        <div className="flex justify-between items-start mb-1">
                            <span className="font-semibold text-slate-700 truncate w-2/3">
                                {doc.filename}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold
                                ${doc.riskScore > 75 ? 'bg-red-100 text-red-600' :
                                    doc.riskScore > 50 ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'}
                            `}>
                                RISK: {doc.riskScore}%
                            </span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            {[
                                doc.riskScore > 75 && <span className="flex items-center text-red-500 font-bold"><AlertTriangle size={10} className="mr-1" /> Critical</span>,
                                (doc.ai_summary || "").toLowerCase().includes("fall") && <span className="flex items-center text-orange-500"><TrendingUp size={10} className="mr-1" /> Fall Risk</span>
                            ].filter(Boolean)}
                            <span className="ml-auto">{new Date(doc.created_at).toLocaleDateString()}</span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default RiskRadar;
