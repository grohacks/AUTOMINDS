
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Pill, Plus, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MedicationList = ({ patientId }) => {
    const [medications, setMedications] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newMed, setNewMed] = useState({ name: '', dosage: '', frequency: '', start_date: '' });

    useEffect(() => {
        fetchMedications();
    }, [patientId]);

    const fetchMedications = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/medications/${patientId}`);
            setMedications(res.data);
        } catch (err) {
            console.error("Failed to fetch medications", err);
        }
    };

    const handleAddMedication = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8000/medications', {
                ...newMed,
                patient_id: patientId
            });
            setNewMed({ name: '', dosage: '', frequency: '', start_date: '' });
            setIsAdding(false);
            fetchMedications();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Discontinue this medication?")) return;
        try {
            await axios.delete(`http://localhost:8000/medications/${id}`);
            fetchMedications();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Pill className="text-purple-500" size={20} /> Current Medications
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
                        onSubmit={handleAddMedication}
                        className="mb-6 space-y-3 bg-slate-50 p-4 rounded-lg overflow-hidden"
                    >
                        <input
                            placeholder="Medication Name (e.g. Lisinopril)"
                            className="input-field"
                            value={newMed.name}
                            onChange={e => setNewMed({ ...newMed, name: e.target.value })}
                            required
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                placeholder="Dosage (e.g. 10mg)"
                                className="input-field"
                                value={newMed.dosage}
                                onChange={e => setNewMed({ ...newMed, dosage: e.target.value })}
                                required
                            />
                            <input
                                placeholder="Freq (e.g. QD)"
                                className="input-field"
                                value={newMed.frequency}
                                onChange={e => setNewMed({ ...newMed, frequency: e.target.value })}
                                required
                            />
                        </div>
                        <input
                            type="date"
                            className="input-field"
                            value={newMed.start_date}
                            onChange={e => setNewMed({ ...newMed, start_date: e.target.value })}
                            required
                        />
                        <button type="submit" className="btn-primary w-full bg-purple-600 hover:bg-purple-700">Add Prescription</button>
                    </motion.form>
                )}
            </AnimatePresence>

            <div className="space-y-3">
                {medications.length === 0 ? (
                    <p className="text-slate-400 text-sm text-center py-4">No active medications.</p>
                ) : (
                    medications.map(med => (
                        <motion.div
                            key={med.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:shadow-sm transition-shadow bg-white group"
                        >
                            <div>
                                <h4 className="font-semibold text-slate-800">{med.name} <span className="text-slate-500 font-normal">{med.dosage}</span></h4>
                                <p className="text-xs text-slate-500">{med.frequency} • Started: {med.start_date}</p>
                            </div>
                            <button
                                onClick={() => handleDelete(med.id)}
                                className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 size={16} />
                            </button>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MedicationList;
