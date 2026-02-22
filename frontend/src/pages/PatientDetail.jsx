import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

import { motion, AnimatePresence } from 'framer-motion';
import { FileText, AlertTriangle, Plus, Mic, User, Clock, RefreshCw } from 'lucide-react';
import PatientChat from '../components/PatientChat';
import MedicationList from '../components/MedicationList';
import VitalsChart from '../components/VitalsChart';

const PatientDetail = () => {
    const { id } = useParams();
    const [patient, setPatient] = useState(null);
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const recognitionRef = useRef(null);

    useEffect(() => {
        fetchPatientData();
        fetchNotes();

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [id]);

    const fetchPatientData = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:8000/patients/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatient(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchNotes = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:8000/notes/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotes(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!newNote.trim()) return;

        setIsAnalyzing(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:8000/notes', {
                patient_id: id,
                note_text: newNote
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewNote('');
            fetchNotes();
        } catch (err) {
            console.error(err);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const toggleListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert('Voice input not supported in this browser. Please use Chrome, Edge, or Safari.');
            return;
        }

        if (isListening) {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            setIsListening(false);
            setInterimTranscript('');
            return;
        }

        try {
            const recognition = new SpeechRecognition();
            recognitionRef.current = recognition;

            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onstart = () => setIsListening(true);

            recognition.onend = () => {
                setIsListening(false);
                setInterimTranscript('');
            };

            recognition.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
                setInterimTranscript('');
                if (event.error === 'not-allowed') {
                    alert('Microphone access denied. Please allow microphone access.');
                }
            };

            recognition.onresult = (event) => {
                let interim = '';
                let final = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        final += event.results[i][0].transcript;
                    } else {
                        interim += event.results[i][0].transcript;
                    }
                }

                if (final) {
                    setNewNote(prev => (prev ? prev + ' ' : '') + final);
                }
                setInterimTranscript(interim);
            };

            recognition.start();
        } catch (error) {
            console.error("Failed to start recognition:", error);
            alert("Could not start voice recognition.");
        }
    };

    if (!patient) return <div>Loading...</div>;

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-4xl font-bold text-slate-900 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                    {patient.full_name}
                </h1>
                <div className="flex gap-6 text-slate-500 mt-3 text-sm font-medium">
                    <span className="flex items-center gap-1"><User size={16} /> ID: #{patient.id}</span>
                    <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600">DOB: {patient.date_of_birth}</span>
                    <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600">Gender: {patient.gender}</span>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Plus size={20} className="text-blue-500" /> New Clinical Note
                        </h2>
                        <form onSubmit={handleAddNote}>
                            <div className="relative">
                                <textarea
                                    className="input-field min-h-[150px] resize-y"
                                    placeholder="Enter clinical observations..."
                                    value={isListening ? (newNote + (newNote && interimTranscript ? ' ' : '') + interimTranscript) : newNote}
                                    onChange={e => setNewNote(e.target.value)}
                                    readOnly={isListening}
                                />
                                <button
                                    type="button"
                                    onClick={toggleListening}
                                    className={`absolute bottom-3 right-3 p-2 rounded-full transition-all duration-300 ${isListening ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/50 scale-110' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                    title={isListening ? "Stop Listening" : "Start Voice Input"}
                                >
                                    <Mic size={20} />
                                </button>
                                {isListening && (
                                    <span className="absolute bottom-4 right-14 text-xs font-medium text-red-500 animate-pulse">
                                        Listening...
                                    </span>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={isAnalyzing || !newNote.trim()}
                                className={`mt-4 w-full flex justify-center items-center py-2.5 rounded-lg font-semibold transition-colors ${isAnalyzing || !newNote.trim() ? 'bg-blue-300 cursor-not-allowed text-blue-50' : 'btn-primary'}`}
                            >
                                {isAnalyzing ? (
                                    <>
                                        <RefreshCw className="animate-spin mr-2" size={20} />
                                        Analyzing Clinical Data...
                                    </>
                                ) : "Analyze Note"}
                            </button>
                        </form>
                    </div>

                    <VitalsChart patientId={id} />

                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <Clock className="text-blue-500" size={20} /> Clinical History
                        </h2>
                        <AnimatePresence>
                            {notes.map((note, idx) => (
                                <motion.div
                                    key={note.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                                                <FileText size={18} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-800">Clinical Note</h3>
                                                <p className="text-xs text-slate-500 flex items-center gap-1">
                                                    {new Date(note.created_at).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${note.ai_risk_level === 'HIGH' ? 'bg-red-100 text-red-600' :
                                            note.ai_risk_level === 'MEDIUM' ? 'bg-orange-100 text-orange-600' :
                                                'bg-emerald-100 text-emerald-600'
                                            }`}>
                                            {note.ai_risk_level} RISK
                                        </span>
                                    </div>
                                    <p className="text-slate-600 mb-4 whitespace-pre-wrap leading-relaxed">{note.note_text}</p>

                                    {note.ai_summary && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="bg-slate-50 p-4 rounded-lg border border-slate-100"
                                        >
                                            <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-2 tracking-wider">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> AI Analysis
                                            </h4>
                                            <div className="space-y-2">
                                                <p className="text-sm text-slate-700"><span className="font-semibold">Summary:</span> {note.ai_summary}</p>
                                                <p className="text-sm text-slate-700"><span className="font-semibold">Plan:</span> {note.ai_recommendations}</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="space-y-6">
                    <PatientChat patientId={id} />
                    <MedicationList patientId={id} />
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-red-600">
                            <AlertTriangle size={20} /> Active Alerts
                        </h2>
                        {notes.some(n => n.ai_risk_level === 'HIGH') ? (
                            <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                                <p className="text-red-800 font-medium">High Risk Factors Detected</p>
                                <p className="text-red-600 text-sm mt-1">Patient requires immediate attention based on recent clinical notes.</p>
                            </div>
                        ) : (
                            <p className="text-slate-500">No active alerts.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDetail;
