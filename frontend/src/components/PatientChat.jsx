import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, MessageSquare, Loader } from 'lucide-react';

const PatientChat = ({ patientId }) => {
    const [messages, setMessages] = useState([
        { role: 'ai', content: 'Hello! I have reviewed this patient\'s file. Ask me anything about their history, medications, or notes.' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:8000/chat',
                { patient_id: patientId, question: userMessage.content },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const aiMessage = { role: 'ai', content: response.data.answer };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { role: 'error', content: "Sorry, I encountered an error answering that." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col h-[500px]">
            <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                    <MessageSquare size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-slate-800">Chat with Patient File</h3>
                    <p className="text-xs text-slate-500">AI-powered medical assistant</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === 'user'
                                ? 'bg-blue-600 text-white rounded-br-none'
                                : msg.role === 'error'
                                    ? 'bg-red-50 text-red-600 border border-red-100'
                                    : 'bg-slate-100 text-slate-800 rounded-bl-none'
                            }`}>
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-slate-100 rounded-lg p-3 rounded-bl-none flex items-center gap-2">
                            <Loader className="animate-spin text-slate-400" size={16} />
                            <span className="text-xs text-slate-400">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-slate-100 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about allergies, diagnosis, timeline..."
                    className="flex-1 p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    disabled={loading}
                />
                <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
};

export default PatientChat;
