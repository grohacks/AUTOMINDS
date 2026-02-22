import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const PatientList = () => {
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [newPatient, setNewPatient] = useState({ full_name: '', date_of_birth: '', gender: '' });

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:8000/patients', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatients(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreatePatient = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:8000/patients', newPatient, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowModal(false);
            fetchPatients();
            setNewPatient({ full_name: '', date_of_birth: '', gender: '' });
        } catch (err) {
            console.error(err);
        }
    };

    const filteredPatients = patients.filter(p =>
        p.full_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Patients</h1>
                    <p className="text-slate-500">Manage patient records</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} /> Add Patient
                </button>
            </div>

            <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input
                    type="text"
                    placeholder="Search patients..."
                    className="input-field pl-10"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPatients.map((patient) => (
                    <Link key={patient.id} to={`/patients/${patient.id}`}>
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="card hover:shadow-md transition-all cursor-pointer group"
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                    {patient.full_name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">{patient.full_name}</h3>
                                    <p className="text-slate-500 text-sm">ID: #{patient.id}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
                                <div>
                                    <p className="text-xs text-slate-400 uppercase">DOB</p>
                                    <p>{patient.date_of_birth}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 uppercase">Gender</p>
                                    <p>{patient.gender}</p>
                                </div>
                            </div>
                        </motion.div>
                    </Link>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-xl w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-6">New Patient</h2>
                        <form onSubmit={handleCreatePatient} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Full Name</label>
                                <input required className="input-field" value={newPatient.full_name} onChange={e => setNewPatient({ ...newPatient, full_name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Date of Birth</label>
                                <input required type="date" className="input-field" value={newPatient.date_of_birth} onChange={e => setNewPatient({ ...newPatient, date_of_birth: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Gender</label>
                                <select className="input-field" value={newPatient.gender} onChange={e => setNewPatient({ ...newPatient, gender: e.target.value })}>
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>
                            <div className="flex gap-3 justify-end mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                                <button type="submit" className="btn-primary">Create Patient</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientList;
