import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, LogOut, Menu, X, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setIsMenuOpen(false);
  };

  return (
    <nav className="fixed w-full top-0 bg-white/80 backdrop-blur-2xl border-b border-white/40 z-[100] shadow-sm shadow-slate-200/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3 text-indigo-600 hover:scale-105 transition-transform duration-300 group">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl shadow-lg shadow-indigo-200 text-white group-hover:rotate-6 transition-transform">
                <BookOpen className="h-6 w-6" />
              </div>
              <span className="font-black text-2xl tracking-tighter text-slate-900 uppercase">Research<span className="text-indigo-600">Hub</span></span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {user ? (
              <>
                <Link to="/dashboard" className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-all uppercase tracking-[0.2em]">
                  Dashboard
                </Link>
                <div className="flex items-center gap-4 pl-8 border-l border-slate-200">
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-black text-slate-900 uppercase tracking-tight">{user.name}</span>
                    <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100 mt-1">{user.role}</span>
                  </div>
                  <button 
                    onClick={handleLogout} 
                    className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all rounded-2xl border border-transparent hover:border-red-100"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-all uppercase tracking-[0.2em]">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-3 px-8 text-[10px] tracking-widest">
                  Create Account
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-3 bg-slate-50 text-slate-600 rounded-2xl border border-slate-200 hover:bg-white hover:border-indigo-300 transition-all"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-3xl border-b border-slate-100 animate-fade-in-up">
          <div className="px-6 py-10 space-y-8">
            {user ? (
              <>
                <div className="flex items-center gap-4 p-6 bg-slate-50 rounded-[32px] border border-slate-100">
                   <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl font-black shadow-xl shadow-indigo-100">
                     {user.name.charAt(0)}
                   </div>
                   <div>
                     <p className="font-black text-slate-900 text-lg leading-tight uppercase tracking-tight">{user.name}</p>
                     <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mt-1">{user.role}</p>
                   </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <Link 
                    to="/dashboard" 
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center py-5 bg-white border border-slate-200 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-700 hover:border-indigo-300 hover:text-indigo-600 transition-all"
                  >
                    Enter Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center justify-center py-5 bg-red-50 border border-red-100 rounded-2xl font-black text-xs uppercase tracking-widest text-red-600 hover:bg-red-100 transition-all gap-3"
                  >
                    <LogOut className="h-5 w-5" /> Terminate Session
                  </button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-4 pt-4">
                <Link 
                  to="/login" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center py-5 bg-white border border-slate-200 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-700 hover:border-indigo-300 hover:text-indigo-600 transition-all"
                >
                  Access Account
                </Link>
                <Link 
                  to="/register" 
                  onClick={() => setIsMenuOpen(false)}
                  className="btn-primary py-5 text-xs tracking-[0.2em]"
                >
                  Join the Hub
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
