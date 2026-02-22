import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';

const AlertNotification = ({ alert, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 5000);
        return () => clearTimeout(timer);
    }, [alert, onClose]);

    return (
        <AnimatePresence>
            {alert && (
                <motion.div
                    initial={{ opacity: 0, y: -50, x: 50 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    exit={{ opacity: 0, y: -20, x: 20 }}
                    className="fixed top-5 right-5 bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-lg flex items-start gap-4 z-50 max-w-sm"
                >
                    <AlertTriangle className="text-red-500 flex-shrink-0" size={24} />
                    <div className="flex-1">
                        <h3 className="text-red-800 font-bold text-sm uppercase tracking-wide">High Risk Alert</h3>
                        <p className="text-red-700 text-sm mt-1">{alert.message}</p>
                    </div>
                    <button onClick={onClose} className="text-red-400 hover:text-red-600">
                        <X size={18} />
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AlertNotification;
