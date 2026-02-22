
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, User, Activity, FileText, Brain, ChevronRight, AlertTriangle, CheckCircle } from 'lucide-react';

const DoctorDashboard = () => {
    const { user } = useAuth();
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [symptoms, setSymptoms] = useState('');
    const [diagnosisResult, setDiagnosisResult] = useState(null);
    const [diagnosing, setDiagnosing] = useState(false);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:8000/doctor/patients', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatients(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch patients", err);
            setLoading(false);
        }
    };

    const calculateAge = (dob) => {
        if (!dob) return 'N/A';
        const birthDate = new Date(dob);
        const ageDifMs = Date.now() - birthDate.getTime();
        const ageDate = new Date(ageDifMs);
        return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    const handleDiagnose = async () => {
        if (!symptoms) return;
        setDiagnosing(true);
        setDiagnosisResult(null);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:8000/doctor/diagnose',
                { symptoms, patient_id: selectedPatient?.id },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setDiagnosisResult(res.data);
        } catch (err) {
            console.error("Diagnosis failed", err);
        } finally {
            setDiagnosing(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading Doctor's Panel...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <header className="flex justify-between items-center mb-8 border-b border-gray-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <Stethoscope className="w-8 h-8 text-emerald-600" />
                        Dr. {user?.full_name || 'Doctor'}
                    </h1>
                    <p className="text-gray-500 mt-2">Daily Rounds & Diagnostic Assistant</p>
                </div>
                <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium">
                    {patients.length} Assigned Patients
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Patient List (Rounding) */}
                <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-fit">
                    <div className="p-4 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700">
                        Rounding List
                    </div>
                    <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                        {patients.map(p => (
                            <div
                                key={p.id}
                                onClick={() => { setSelectedPatient(p); setSymptoms(`Patient: ${p.full_name}, Age: ${calculateAge(p.date_of_birth)}. Symptoms: ...`); setDiagnosisResult(null); }}
                                className={`p-4 cursor-pointer hover:bg-blue-50 transition border-l-4 ${selectedPatient?.id === p.id ? 'bg-blue-50 border-blue-500' : 'border-transparent'}`}
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{p.full_name}</h3>
                                        <p className="text-sm text-gray-500">ID: #{p.id} • {p.gender}</p>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-400" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Work Area */}
                <div className="lg:col-span-2 space-y-6">
                    {selectedPatient ? (
                        <>
                            {/* Patient Quick Context */}
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <User className="text-blue-500" />
                                    {selectedPatient.full_name}
                                </h2>
                                <div className="grid grid-cols-3 gap-4 text-sm">
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <span className="block text-gray-500 text-xs">Age/Gender</span>
                                        <span className="font-medium text-gray-900">{calculateAge(selectedPatient.date_of_birth)} / {selectedPatient.gender}</span>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <span className="block text-gray-500 text-xs">Code Status</span>
                                        <span className="font-medium text-gray-900">{selectedPatient.code_status || 'Full Code'}</span>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <span className="block text-gray-500 text-xs">Admission</span>
                                        <span className="font-medium text-gray-900">{selectedPatient.created_at ? new Date(selectedPatient.created_at).toLocaleDateString() : 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* AI Diagnostic Tool */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="p-4 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between">
                                    <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                                        <Brain className="w-5 h-5" />
                                        AI Differential Diagnosis
                                    </h3>
                                    <span className="text-xs bg-indigo-200 text-indigo-800 px-2 py-1 rounded">Beta</span>
                                </div>
                                <div className="p-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Clinical Presentation / Symptoms
                                    </label>
                                    <textarea
                                        className="w-full border rounded-lg p-3 h-32 focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                                        value={symptoms}
                                        onChange={(e) => setSymptoms(e.target.value)}
                                        placeholder="Enter symptoms, vitals, and history here..."
                                    />
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            onClick={handleDiagnose}
                                            disabled={diagnosing || !symptoms}
                                            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {diagnosing ? 'Analyzing...' : <>Generate Differential <Brain size={16} /></>}
                                        </button>
                                    </div>

                                    {/* Results */}
                                    {diagnosisResult && (
                                        <div className="mt-6 animate-fade-in space-y-6">
                                            {diagnosisResult.red_flags?.length > 0 && (
                                                <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                                                    <h4 className="flex items-center gap-2 text-red-700 font-bold mb-2">
                                                        <AlertTriangle size={18} />
                                                        Red Flags
                                                    </h4>
                                                    <ul className="list-disc list-inside text-sm text-red-600">
                                                        {diagnosisResult.red_flags.map((flag, i) => (
                                                            <li key={i}>{flag}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            <div>
                                                <h4 className="font-bold text-gray-900 mb-3">Top Diagnoses</h4>
                                                <div className="space-y-3">
                                                    {diagnosisResult.diagnoses?.map((d, i) => (
                                                        <div key={i} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition bg-white">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <h5 className="font-bold text-lg text-indigo-900">{d.name}</h5>
                                                                <span className={`px-2 py-1 rounded text-xs font-bold ${d.probability === 'High' ? 'bg-red-100 text-red-700' :
                                                                    d.probability === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                                        'bg-green-100 text-green-700'
                                                                    }`}>
                                                                    {d.probability} Prob
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 mb-3">{d.reasoning}</p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {d.tests?.map((t, idx) => (
                                                                    <span key={idx} className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs border border-indigo-100">
                                                                        {t}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Prescription Assistant */}
                            <PrescriptionPanel patientId={selectedPatient.id} />
                        </>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 p-12">
                            <Stethoscope size={64} className="mb-4 opacity-20" />
                            <p className="text-lg">Select a patient from the rounding list to start.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const PrescriptionPanel = ({ patientId }) => {
    const [medName, setMedName] = useState('');
    const [dosage, setDosage] = useState('');
    const [status, setStatus] = useState('idle'); // idle, checking, review_required, success, error
    const [safetyResult, setSafetyResult] = useState(null);
    const [message, setMessage] = useState('');

    const handlePrescribe = async (force = false) => {
        if (!medName || !dosage) return;
        setStatus('checking');
        setMessage('');

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:8000/doctor/prescribe',
                { patient_id: patientId, medication_name: medName, dosage, force_override: force },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.status === 'success') {
                setStatus('success');
                setMedName('');
                setDosage('');
                setMessage('Prescription sent to pharmacy.');
                setTimeout(() => setStatus('idle'), 3000);
            } else if (res.data.status === 'review_required') {
                setStatus('review_required');
                setSafetyResult(res.data.safety_check);
            } else {
                setMessage(res.data.message);
                setStatus('error');
            }
        } catch (err) {
            console.error(err);
            setStatus('error');
            setMessage("Failed to process prescription.");
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
                <h3 className="font-bold text-emerald-900 flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Smart Prescription Assistant
                </h3>
            </div>
            <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Medication Name</label>
                        <input
                            className="w-full border rounded-lg px-4 py-2"
                            placeholder="e.g. Amoxicillin"
                            value={medName}
                            onChange={(e) => setMedName(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                        <input
                            className="w-full border rounded-lg px-4 py-2"
                            placeholder="e.g. 500mg TID"
                            value={dosage}
                            onChange={(e) => setDosage(e.target.value)}
                        />
                    </div>
                </div>

                {status === 'review_required' && safetyResult && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 animate-pulse-soft">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="text-red-600 shrink-0 mt-1" />
                            <div>
                                <h4 className="font-bold text-red-800">Safety Alert: {safetyResult.status}</h4>
                                <ul className="list-disc list-inside text-sm text-red-700 mt-2 space-y-1">
                                    {safetyResult.interactions?.map((inter, i) => (
                                        <li key={i}>
                                            <span className="font-semibold">{inter.type}:</span> {inter.description}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-4 flex gap-3">
                                    <button
                                        onClick={() => setStatus('idle')}
                                        className="px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => handlePrescribe(true)}
                                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
                                    >
                                        Override & Prescribe
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {status === 'success' && (
                    <div className="bg-green-50 text-green-700 p-3 rounded-lg flex items-center gap-2">
                        <CheckCircle size={18} />
                        {message}
                    </div>
                )}
                {status === 'error' && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-lg flex items-center gap-2">
                        <AlertTriangle size={18} />
                        {message}
                    </div>
                )}

                {status !== 'review_required' && (
                    <button
                        onClick={() => handlePrescribe(false)}
                        disabled={status === 'checking' || !medName || !dosage}
                        className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50"
                    >
                        {status === 'checking' ? 'Checking Safety...' : 'Prescribe Medication'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default DoctorDashboard;
