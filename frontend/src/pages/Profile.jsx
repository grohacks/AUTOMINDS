
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Camera, Save, Loader } from 'lucide-react';

const Profile = () => {
    const { user, login } = useAuth(); // login triggers user refresh
    const [fullName, setFullName] = useState(user?.full_name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [profilePic, setProfilePic] = useState(user?.profile_picture_url || '');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (user) {
            setFullName(user.full_name || '');
            setEmail(user.email || '');
            setProfilePic(user.profile_picture_url || '');
        }
    }, [user]);

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const token = localStorage.getItem('token');
            const response = await axios.put('http://localhost:8000/auth/me', {
                full_name: fullName,
                email: email, // Backend validates if changed
                profile_picture_url: profilePic
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Refresh user context via re-login/re-fetch logic or manual update
            // Since useAuth doesn't expose a manual refresh, we'll rely on the effect or reload
            // But ideally AuthContext should have a refreshUser method. For now, simple alert.
            setMessage("Profile updated successfully! (Reload to see changes everywhere)");
            setLoading(false);
        } catch (error) {
            console.error("Update failed:", error);
            setMessage("Failed to update profile.");
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                <User className="w-8 h-8 text-blue-600" />
                Your Profile
            </h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Left: Avatar */}
                    <div className="flex flex-col items-center space-y-4">
                        <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 border-4 border-white shadow-lg relative group">
                            {profilePic ? (
                                <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-500 font-bold text-4xl">
                                    {fullName ? fullName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer">
                                <Camera className="text-white w-8 h-8" />
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 text-center max-w-[150px]">
                            Paste an image URL below to update your photo.
                        </p>
                    </div>

                    {/* Right: Form */}
                    <form onSubmit={handleSave} className="flex-1 space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <input
                                type="text"
                                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Enter your full name"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                            <input
                                type="email"
                                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled // Email change is tricky, disable for MVP or handle carefully
                            />
                            <p className="text-xs text-gray-400 mt-1">Email cannot be changed directly.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Picture URL</label>
                            <input
                                type="text"
                                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={profilePic}
                                onChange={(e) => setProfilePic(e.target.value)}
                                placeholder="https://example.com/photo.jpg"
                            />
                        </div>

                        {message && (
                            <div className={`p-3 rounded-lg text-sm ${message.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2"
                        >
                            {loading ? <Loader className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
                            Save Changes
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
