import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, FileText, Search, Clock, ChevronRight, Upload, Loader2 } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/documents/my-documents', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setDocuments(response.data);
        } catch (err) {
            console.error("Error fetching docs", err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            await axios.post('http://localhost:8080/api/documents/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${user.token}`
                }
            });
            fetchDocuments();
        } catch (err) {
            alert("Upload failed. Make sure you're logged in correctly.");
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">My Documents</h1>
                    <p className="text-slate-500">Manage and sign your PDF documents securely.</p>
                </div>

                <label className="cursor-pointer bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-500 transition-all flex items-center gap-2 shadow-lg shadow-primary-200">
                    <Plus size={20} />
                    New Document
                    <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
                </label>
            </header>

            {/* Stats/Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Files', value: documents.length, color: 'bg-blue-50 text-blue-600' },
                    { label: 'Pending Signature', value: documents.filter(d => d.status === 'PENDING').length || 0, color: 'bg-amber-50 text-amber-600' },
                    { label: 'Completed', value: 0, color: 'bg-green-50 text-green-600' },
                    { label: 'Drafts', value: 0, color: 'bg-slate-50 text-slate-600' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-1">
                        <span className="text-sm font-medium text-slate-500">{stat.label}</span>
                        <span className={`text-2xl font-bold ${stat.color} w-fit px-2 rounded-lg`}>{stat.value}</span>
                    </div>
                ))}
            </div>

            {/* Search & Filter */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                    type="text"
                    placeholder="Search documents..."
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-100 transition-all"
                />
            </div>

            {/* Document List */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="h-64 flex items-center justify-center">
                        <Loader2 className="animate-spin text-primary-500" size={32} />
                    </div>
                ) : documents.length > 0 ? (
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-500 text-sm font-semibold border-b border-slate-100">
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Uploaded</th>
                                <th className="px-6 py-4">Size</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {documents.map((doc) => (
                                <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center">
                                                <FileText size={20} />
                                            </div>
                                            <span className="font-semibold text-slate-700">{doc.fileName}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">
                                        <div className="flex items-center gap-1.5">
                                            <Clock size={16} />
                                            {new Date(doc.uploadDate).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">
                                        {(doc.size / 1024).toFixed(1)} KB
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link
                                            to={`/edit/${doc.id}`}
                                            className="text-primary-600 font-bold flex items-center gap-1 hover:gap-2 transition-all"
                                        >
                                            Sign Now
                                            <ChevronRight size={18} />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-4">
                        <Upload size={48} className="opacity-20" />
                        <p className="font-medium">No documents yet. Upload your first file to get started.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
