import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, File, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DocumentUpload = () => {
    const [file, setFile] = useState(null);
    const [patients, setPatients] = useState([]);
    const [selectedPatientId, setSelectedPatientId] = useState('');
    const [status, setStatus] = useState('idle'); // idle, uploading, success, error
    const [uploadResult, setUploadResult] = useState(null);

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const res = await axios.get('http://localhost:8000/patients');
                setPatients(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchPatients();
    }, []);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file || !selectedPatientId) return;

        setStatus('uploading');
        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`http://localhost:8000/upload?patient_id=${selectedPatientId}`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                    // Content-Type for multipart/form-data is set automatically by axios when body is FormData
                }
            });
            setStatus('success');
            setUploadResult(res.data);
            setFile(null);
        } catch (err) {
            console.error(err);
            setStatus('error');
            setUploadResult({ detail: err.response?.data?.detail || err.message });
        }
    };

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-800 mb-8">Upload Documents</h1>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100">
                <form onSubmit={handleUpload} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Select Patient</label>
                        <select
                            className="input-field"
                            value={selectedPatientId}
                            onChange={e => setSelectedPatientId(e.target.value)}
                            required
                        >
                            <option value="">Select a patient...</option>
                            {patients.map(p => (
                                <option key={p.id} value={p.id}>{p.full_name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                        <input
                            type="file"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            accept=".pdf,.txt,.png,.jpg,.jpeg"
                            required
                        />
                        <div className="flex flex-col items-center gap-3">
                            <div className="bg-blue-50 p-4 rounded-full text-blue-500">
                                <Upload size={32} />
                            </div>
                            <div>
                                <p className="font-medium text-slate-700">Click to upload or drag and drop</p>
                                <p className="text-sm text-slate-500">PDF, TXT, PNG, JPG (max 10MB)</p>
                            </div>
                            {file && (
                                <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-sm mt-2">
                                    <File size={14} />
                                    {file.name}
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={status === 'uploading' || !file || !selectedPatientId}
                        className={`w-full btn-primary py-3 flex items-center justify-center gap-2 ${status === 'uploading' ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {status === 'uploading' ? 'Processing...' : 'Upload Document'}
                    </button>

                    {status === 'success' && (
                        <div className="space-y-4">
                            <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-2">
                                <CheckCircle size={20} />
                                Upload successful! Document processed.
                            </div>

                            {uploadResult && (
                                <div className="bg-white p-6 rounded-xl border border-slate-200 mt-4">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-bold text-slate-700 flex items-center gap-2">
                                            <File size={20} className="text-blue-500" /> AI Analysis Result
                                        </h3>
                                        {uploadResult.ai_risk_level && (
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${uploadResult.ai_risk_level === 'HIGH' ? 'bg-red-100 text-red-600' :
                                                uploadResult.ai_risk_level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-600' :
                                                    'bg-green-100 text-green-600'
                                                }`}>
                                                {uploadResult.ai_risk_level} RISK
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-500 uppercase">Summary</h4>
                                            <p className="text-slate-700 mt-1">{uploadResult.ai_summary || "No summary available."}</p>
                                        </div>
                                        {uploadResult.ai_recommendations && (
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-500 uppercase">Recommendations</h4>
                                                <p className="text-slate-700 mt-1">{uploadResult.ai_recommendations}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2">
                            <AlertCircle size={20} />
                            <div>
                                <p className="font-bold">Upload failed</p>
                                <p className="text-sm">{uploadResult?.detail || "Please check your connection or file format."}</p>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default DocumentUpload;
