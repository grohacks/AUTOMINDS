
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Bot, Activity, CheckCircle, AlertTriangle } from 'lucide-react';

import { useLocation } from 'react-router-dom';

const AgentChat = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, sender: 'agent', text: "Hello! I'm your Clinical Copilot. Tell me what to do (e.g., 'Order 500mg Amoxicillin' or 'Add a note about dizziness')." }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const location = useLocation();

    // Context Awareness: Extract Patient ID from URL
    const getCurrentPatientId = () => {
        const pathParts = location.pathname.split('/');
        // Check if pattern is /patients/:id
        if (pathParts[1] === 'patients' && pathParts[2] && !isNaN(pathParts[2])) {
            return parseInt(pathParts[2]);
        }
        return 1; // Default fallback to Patient 1
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async (textOverride = null) => {
        const textToSend = textOverride || input;
        if (!textToSend.trim()) return;

        const currentPatientId = getCurrentPatientId();
        const userMsg = { id: Date.now(), sender: 'user', text: textToSend };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        // Add visual indicator of context if specific patient
        if (currentPatientId !== 1) {
            setMessages(prev => [...prev, {
                id: Date.now() + 0.5,
                sender: 'system',
                text: `(Executing for Patient ID: ${currentPatientId})`,
                status: 'info'
            }]);
        }

        try {
            // Call Agent Backend
            const res = await axios.post('http://localhost:8000/agent/execute', {
                question: userMsg.text,
                patient_id: currentPatientId // Dynamic ID
            });

            const agentResponse = res.data;
            let responseText = "";
            let status = "info";

            if (agentResponse.status === 'success') {
                responseText = `✅ Done: ${agentResponse.message}`;
                status = "success";
            } else {
                responseText = `❌ Error: ${agentResponse.message}`;
                status = "error";
            }

            const botMsg = {
                id: Date.now() + 1,
                sender: 'agent',
                text: responseText,
                status: status
            };
            setMessages(prev => [...prev, botMsg]);

        } catch (error) {
            console.error("Agent Error:", error);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                sender: 'agent',
                text: "⚠️ System Error: Unable to reach the agent service.",
                status: "error"
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-blue-600 rounded-full shadow-xl flex items-center justify-center text-white hover:bg-blue-700 transition-colors"
                title="Open Clinical Copilot"
            >
                {isOpen ? <X size={24} /> : <Bot size={28} />}
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="fixed bottom-24 right-6 z-50 w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-slate-900 p-4 flex items-center justify-between text-white">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-blue-500 rounded-lg">
                                    <Bot size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">Clinical Copilot</h3>
                                    <p className="text-[10px] text-blue-200 flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                                        Online & Ready
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 bg-slate-50 p-4 overflow-y-auto space-y-4">
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap
                                            ${msg.sender === 'user'
                                                ? 'bg-blue-600 text-white rounded-br-none'
                                                : msg.status === 'success'
                                                    ? 'bg-green-50 text-green-800 border border-green-100 rounded-bl-none'
                                                    : msg.status === 'error'
                                                        ? 'bg-red-50 text-red-800 border border-red-100 rounded-bl-none'
                                                        : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
                                            }
                                        `}
                                    >
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-bl-none flex items-center gap-2">
                                        <div className="flex space-x-1">
                                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                        </div>
                                        <span className="text-xs text-slate-400">Processing action...</span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-3 bg-white border-t border-slate-100">
                            {/* Quick Action Chips */}
                            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
                                <button
                                    onClick={() => { setInput("Add note: "); document.querySelector('input[type="text"]')?.focus(); }}
                                    className="whitespace-nowrap px-3 py-1.5 bg-green-50 text-green-600 text-xs font-medium rounded-full hover:bg-green-100 transition-colors border border-green-100 flex items-center gap-1"
                                >
                                    📝 Add Note
                                </button>
                                <button
                                    onClick={() => { setInput("Draft an SBAR for this patient"); handleSend("Draft an SBAR for this patient"); }}
                                    className="whitespace-nowrap px-3 py-1.5 bg-orange-50 text-orange-600 text-xs font-medium rounded-full hover:bg-orange-100 transition-colors border border-orange-100 flex items-center gap-1"
                                >
                                    📢 Draft SBAR
                                </button>
                                <button
                                    onClick={() => { setInput("What are my pending tasks?"); handleSend("What are my pending tasks?"); }}
                                    className="whitespace-nowrap px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full hover:bg-blue-100 transition-colors border border-blue-100 flex items-center gap-1"
                                >
                                    📋 Pending Tasks
                                </button>
                                <button
                                    onClick={() => { setInput("Generate my shift report"); handleSend("Generate my shift report"); }}
                                    className="whitespace-nowrap px-3 py-1.5 bg-purple-50 text-purple-600 text-xs font-medium rounded-full hover:bg-purple-100 transition-colors border border-purple-100 flex items-center gap-1"
                                >
                                    🔄 Shift Report
                                </button>
                                <button
                                    onClick={() => { setInput("Check for safety gaps"); handleSend("Check for safety gaps"); }}
                                    className="whitespace-nowrap px-3 py-1.5 bg-red-50 text-red-600 text-xs font-medium rounded-full hover:bg-red-100 transition-colors border border-red-100 flex items-center gap-1"
                                >
                                    🛡️ Safety Check
                                </button>
                            </div>

                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type a command..."
                                    className="w-full bg-slate-100 text-slate-800 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                                    autoFocus
                                />
                                <button
                                    onClick={() => handleSend()}
                                    disabled={!input.trim() || isLoading}
                                    className="absolute right-2 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                            <p className="text-[10px] text-center text-slate-400 mt-2">
                                AI can make mistakes. Verify critical orders.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AgentChat;
