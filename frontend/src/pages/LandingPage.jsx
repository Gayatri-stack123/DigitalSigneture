import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckCircle, Shield, Zap, FileText } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="space-y-24 py-12">
            {/* Hero Section */}
            <section className="text-center space-y-8 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                        The Easiest Way to <span className="text-primary-600">Sign Your PDF</span> Documents
                    </h1>
                    <p className="mt-6 text-xl text-slate-600 leading-relaxed">
                        DocSign is your go-to web application for secure, legally-binding digital signatures.
                        Upload, sign, and send documents faster than ever before.
                    </p>
                    <div className="mt-10 flex items-center justify-center gap-4">
                        <Link to="/signup" className="bg-primary-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-primary-500 transition-all shadow-xl shadow-primary-200 flex items-center gap-2">
                            <Zap size={20} />
                            Start Signing for Free
                        </Link>
                        <Link to="/login" className="bg-white border border-slate-200 text-slate-700 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-slate-50 transition-all">
                            Try Demo
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { icon: <Shield className="text-green-500" />, title: "Secure & Legal", desc: "All signatures are legally binding and protected with enterprise-grade encryption." },
                    { icon: <Zap className="text-yellow-500" />, title: "Lightning Fast", desc: "Upload and sign documents in seconds with our optimized PDF processing engine." },
                    { icon: <FileText className="text-blue-500" />, title: "Manage Anywhere", desc: "Access your documents from any device. Cloud-based management made simple." }
                ].map((feature, i) => (
                    <motion.div
                        key={i}
                        whileHover={{ y: -5 }}
                        className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm"
                    >
                        <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-6">
                            {feature.icon}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                        <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
                    </motion.div>
                ))}
            </section>
        </div>
    );
};

export default LandingPage;
