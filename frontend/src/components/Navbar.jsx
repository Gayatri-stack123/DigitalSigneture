import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileSignature, LogOut, User as UserIcon } from 'lucide-react';

const Navbar = ({ user, logout }) => {
    const navigate = useNavigate();

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white group-hover:bg-primary-500 transition-colors">
                        <FileSignature size={24} />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600">
                        DocSign
                    </span>
                </Link>
                <div className="flex items-center gap-6">
                    {user ? (
                        <>
                            <Link to="/dashboard" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">Dashboard</Link>
                            <div className="h-6 w-[1px] bg-slate-200"></div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                                    <UserIcon size={18} />
                                </div>
                                <span className="text-sm font-medium text-slate-700">{user.email}</span>
                            </div>
                            <button
                                onClick={() => { logout(); navigate('/'); }}
                                className="flex items-center gap-2 text-slate-500 hover:text-red-600 transition-colors"
                            >
                                <LogOut size={18} />
                                <span className="text-sm font-medium">Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">Login</Link>
                            <Link to="/signup" className="bg-primary-600 text-white px-5 py-2 rounded-full font-medium hover:bg-primary-500 transition-all shadow-md shadow-primary-200">
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
