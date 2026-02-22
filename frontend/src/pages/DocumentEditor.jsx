import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, ArrowLeft, Loader2, MousePointer2, Type, Check } from 'lucide-react';
import axios from 'axios';

// Set worker for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const DocumentEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [loading, setLoading] = useState(true);
    const [docData, setDocData] = useState(null);
    const [signatures, setSignatures] = useState([]);
    const [placingMode, setPlacingMode] = useState(false);
    const [saving, setSaving] = useState(false);

    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        fetchDocument();
        fetchSignatures();
    }, [id]);

    const fetchDocument = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api/documents/${id}/view`, {
                headers: { Authorization: `Bearer ${user.token}` },
                responseType: 'blob'
            });
            const url = URL.createObjectURL(response.data);
            setDocData(url);
        } catch (err) {
            console.error("Error fetching doc", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchSignatures = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api/signatures/document/${id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            console.log("Fetched signatures (raw):", JSON.stringify(response.data, null, 2));
            setSignatures(response.data);
        } catch (err) {
            console.error("Error fetching signatures", err);
        }
    };

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
    };

    const handlePageClick = async (e) => {
        if (!placingMode) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        console.log("Placing signature at:", { x, y, page: pageNumber });

        const newSig = {
            document: { id: id },
            signer: { id: user.id },
            x: x,
            y: y,
            pageNumber: pageNumber,
            status: 'SIGNED'
        };

        try {
            const resp = await axios.post('http://localhost:8080/api/signatures/place', newSig, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            console.log("Placement response:", resp.data);
            setPlacingMode(false);
            console.log("Signature placed successfully!");
            fetchSignatures();
        } catch (err) {
            console.error("Signature placement error:", err);
            alert("Failed to place signature: " + (err.response?.data?.message || err.message));
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await axios.post(`http://localhost:8080/api/documents/${id}/finalize`, {}, {
                headers: { Authorization: `Bearer ${user.token}` },
                responseType: 'blob'
            });

            const url = URL.createObjectURL(response.data);
            const link = window.document.createElement('a');
            link.href = url;
            link.download = `signed_${id}.pdf`;
            window.document.body.appendChild(link);
            link.click();
            link.remove();
            alert("Changes saved and signed document downloaded!");
        } catch (err) {
            console.error("Save error:", err);
            alert("Failed to save changes.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            {/* Editor Toolbar */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500">
                        <ArrowLeft size={20} />
                    </button>
                    <div className="h-6 w-[1px] bg-slate-200"></div>
                    <button
                        onClick={() => setPlacingMode(!placingMode)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${placingMode ? 'bg-primary-600 text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
                    >
                        <MousePointer2 size={18} />
                        Place Signature
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-sm font-medium text-slate-600">
                        Page {pageNumber} of {numPages} • {signatures.length} Signatures
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-green-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-500 shadow-lg shadow-green-100 flex items-center gap-2 disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {/* Editor Workspace */}
            <div className="flex-1 bg-slate-200 rounded-2xl overflow-auto p-8 flex justify-center relative custom-scrollbar">
                {loading ? (
                    <div className="flex flex-col items-center justify-center text-slate-500 gap-4">
                        <Loader2 className="animate-spin" size={48} />
                        <span className="font-medium">Loading document...</span>
                    </div>
                ) : docData && (
                    <div className="relative shadow-2xl" style={{ cursor: placingMode ? 'crosshair' : 'default' }}>
                        <Document file={docData} onLoadSuccess={onDocumentLoadSuccess}>
                            <div className="relative">
                                <Page
                                    pageNumber={pageNumber}
                                    scale={1.5}
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                    loading={
                                        <div className="w-[600px] h-[800px] bg-white animate-pulse rounded-lg"></div>
                                    }
                                />
                                {placingMode && (
                                    <div
                                        className="absolute inset-0 z-20 cursor-crosshair bg-primary-500/5 border-2 border-primary-500 shadow-[inset_0_0_50px_rgba(14,165,233,0.1)] animate-pulse"
                                        onClick={handlePageClick}
                                    />
                                )}

                                {/* Signature Overlays */}
                                <AnimatePresence>
                                    {signatures && signatures.map((sig, index) => {
                                        const isOnCurrentPage = Number(sig.pageNumber) === Number(pageNumber);
                                        const xPos = sig.x ?? sig.xCoordinate ?? sig.xcoordinate;
                                        const yPos = sig.y ?? sig.yCoordinate ?? sig.ycoordinate;

                                        console.log(`Sig ${index} [${sig.id}]: page ${sig.pageNumber} (Current: ${pageNumber}), x: ${xPos}, y: ${yPos}, visible: ${isOnCurrentPage}`);

                                        if (!isOnCurrentPage || xPos === undefined) return null;

                                        return (
                                            <motion.div
                                                key={sig.id || `temp-${index}`}
                                                initial={{ opacity: 0, scale: 0.5 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="absolute pointer-events-none group z-30"
                                                style={{
                                                    left: `${xPos}%`,
                                                    top: `${yPos}%`,
                                                    transform: 'translate(-50%, -50%)'
                                                }}
                                            >
                                                <div className="bg-white/90 backdrop-blur-sm border-2 border-primary-500 px-3 py-1.5 rounded-lg shadow-xl flex items-center gap-2">
                                                    <div className="w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center">
                                                        <Check size={12} strokeWidth={4} />
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Signed</span>
                                                </div>
                                                {/* Debug coordinate dot */}
                                                <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-red-500 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        </Document>

                        {placingMode && (
                            <div className="absolute inset-0 pointer-events-none border-4 border-primary-400/30 rounded-lg"></div>
                        )}
                    </div>
                )}
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex justify-center gap-4">
                <button
                    disabled={pageNumber <= 1}
                    onClick={() => setPageNumber(p => p - 1)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    Previous
                </button>
                <button
                    disabled={pageNumber >= numPages}
                    onClick={() => setPageNumber(p => p + 1)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default DocumentEditor;
