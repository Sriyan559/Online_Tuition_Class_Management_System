import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Save, User as UserIcon, Phone, MapPin, Upload } from 'lucide-react';

const Settings = () => {
    const { user, login } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [profileImageUrl, setProfileImageUrl] = useState('');
    const [profileImageSrc, setProfileImageSrc] = useState('');
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        address: '',
        experience: '',
        subjectSpecialization: ''
    });

    useEffect(() => {
        if ((user?.role === 'TEACHER' || user?.role === 'STUDENT') && user?.entityId) {
            const endpoint = user.role === 'TEACHER' ? `/teachers/${user.entityId}` : `/students/${user.entityId}`;
            api.get(endpoint)
                .then(res => {
                    const data = res.data;
                    setFormData({
                        firstName: data.firstName || '',
                        lastName: data.lastName || '',
                        phone: data.phone || '',
                        address: data.address || '',
                        experience: data.experience || '',
                        subjectSpecialization: data.subjectSpecialization || ''
                    });
                    setProfileImageUrl(data.profileImageUrl || '');
                })
                .catch(err => {
                    console.error("Failed to fetch profile", err);
                    // Suppress showing strict error on load so user can still update their info if it's missing
                })
                .finally(() => setLoading(false));
        } else {
            // For other roles, just loading false for now
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        let active = true;
        let objectUrl = null;

        const loadProfileImage = async () => {
            if (!profileImageUrl) {
                setProfileImageSrc('');
                return;
            }
            try {
                let path = String(profileImageUrl || '').trim();
                if (path.startsWith('/api/')) path = path.slice(5);
                path = path.replace(/^\/+/, '');
                const res = await api.get(path, { responseType: 'blob' });
                const blob = res?.data instanceof Blob ? res.data : new Blob([res.data], {
                    type: res?.headers?.['content-type'] || 'image/jpeg'
                });
                objectUrl = URL.createObjectURL(blob);
                if (active) setProfileImageSrc(objectUrl);
            } catch (e) {
                console.error('Failed to load profile image', e);
                if (active) setProfileImageSrc('');
            }
        };

        loadProfileImage();
        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [profileImageUrl]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (user?.role !== 'TEACHER' && user?.role !== 'STUDENT') {
            setErrorMessage("Only teacher and student profiles can be edited at this time.");
            return;
        }

        setSaving(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const endpoint = user.role === 'TEACHER' ? `/teachers/${user.entityId}` : `/students/${user.entityId}`;
            const res = await api.put(endpoint, formData);
            setSuccessMessage("Profile updated successfully!");

            // Optionally, we could update the local storage username here if it changed
            if (res.data) {
                const newUsername = `${res.data.firstName} ${res.data.lastName}`;
                const updatedUser = { ...user, username: newUsername };
                login(updatedUser); // Update context and local storage
            }

            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error("Failed to update profile", error);
            setErrorMessage("Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    const handlePickImage = () => {
        fileInputRef.current?.click();
    };

    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file || (user?.role !== 'STUDENT' && user?.role !== 'TEACHER') || !user?.entityId) return;

        setUploadingImage(true);
        setErrorMessage('');
        setSuccessMessage('');
        try {
            const fd = new FormData();
            fd.append('file', file);
            const endpoint = user.role === 'TEACHER' ? `/teachers/${user.entityId}/profile-image` : `/students/${user.entityId}/profile-image`;
            const res = await api.post(endpoint, fd);
            if (res?.data?.profileImageUrl) {
                setProfileImageUrl(res.data.profileImageUrl);
                setSuccessMessage('Profile image uploaded successfully!');
                setTimeout(() => setSuccessMessage(''), 3000);
            }
        } catch (error) {
            console.error("Failed to upload profile image", error);
            const msg = error?.response?.data?.message || error?.response?.data?.error || "Failed to upload image.";
            setErrorMessage(msg);
        } finally {
            setUploadingImage(false);
            if (e.target) e.target.value = '';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-12 w-12 bg-indigo-200 rounded-full mb-4"></div>
                    <div className="h-4 w-32 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto pb-10"
        >
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Account Settings</h1>
                <p className="text-slate-500 mt-2">Manage your profile information and preferences.</p>
            </div>

            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-8">
                    <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-100">
                        <div className="w-24 h-24 rounded-full bg-indigo-100 border-4 border-white shadow-md overflow-hidden flex-shrink-0">
                            <img
                                src={profileImageSrc || `https://ui-avatars.com/api/?name=${user?.username || 'User'}&background=random&size=128`}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">{user?.username || 'User'}</h2>
                            <p className="text-slate-500">{user?.email}</p>
                            <span className="inline-block mt-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider">
                                {user?.role || 'User'}
                            </span>
                            {(user?.role === 'STUDENT' || user?.role === 'TEACHER') && (
                                <div className="mt-3">
                                    <button
                                        type="button"
                                        onClick={handlePickImage}
                                        disabled={uploadingImage}
                                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors disabled:opacity-70"
                                    >
                                        <Upload size={14} />
                                        {uploadingImage ? 'Uploading…' : 'Upload Image'}
                                    </button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        className="hidden"
                                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {successMessage && (
                            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl text-sm font-medium border border-emerald-100">
                                {successMessage}
                            </div>
                        )}
                        {errorMessage && (
                            <div className="bg-rose-50 text-rose-600 p-4 rounded-xl text-sm font-medium border border-rose-100">
                                {errorMessage}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                    <UserIcon size={16} className="text-slate-400" /> First Name
                                </label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors bg-slate-50 focus:bg-white"
                                    placeholder="Enter first name"
                                    required={user?.role === 'TEACHER' || user?.role === 'STUDENT'}
                                    disabled={user?.role !== 'TEACHER' && user?.role !== 'STUDENT'}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                    <UserIcon size={16} className="text-slate-400" /> Last Name
                                </label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors bg-slate-50 focus:bg-white"
                                    placeholder="Enter last name"
                                    required={user?.role === 'TEACHER' || user?.role === 'STUDENT'}
                                    disabled={user?.role !== 'TEACHER' && user?.role !== 'STUDENT'}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                    <Phone size={16} className="text-slate-400" /> Phone Number
                                </label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors bg-slate-50 focus:bg-white"
                                    placeholder="Enter phone number"
                                    disabled={user?.role !== 'TEACHER' && user?.role !== 'STUDENT'}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                    <MapPin size={16} className="text-slate-400" /> Address
                                </label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors bg-slate-50 focus:bg-white"
                                    placeholder="Enter your address"
                                    disabled={user?.role !== 'TEACHER' && user?.role !== 'STUDENT'}
                                />
                            </div>

                            {user?.role === 'TEACHER' && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                            <UserIcon size={16} className="text-slate-400" /> Experience
                                        </label>
                                        <input
                                            type="text"
                                            name="experience"
                                            value={formData.experience}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors bg-slate-50 focus:bg-white"
                                            placeholder="E.g., 5 Years"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                            <UserIcon size={16} className="text-slate-400" /> Specialization
                                        </label>
                                        <input
                                            type="text"
                                            name="subjectSpecialization"
                                            value={formData.subjectSpecialization}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors bg-slate-50 focus:bg-white"
                                            placeholder="E.g., Mathematics"
                                        />
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="pt-6 flex justify-end">
                            <button
                                type="submit"
                                disabled={saving || (user?.role !== 'TEACHER' && user?.role !== 'STUDENT')}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {saving ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <Save size={18} />
                                )}
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </motion.div>
    );
};

export default Settings;
