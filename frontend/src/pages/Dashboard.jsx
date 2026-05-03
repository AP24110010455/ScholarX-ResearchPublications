import React from 'react';
import { useAuth } from '../context/AuthContext';
import ResearcherDashboard from '../components/dashboards/ResearcherDashboard';
import ReviewerDashboard from '../components/dashboards/ReviewerDashboard';
import EditorDashboard from '../components/dashboards/EditorDashboard';
import AdminDashboard from '../components/dashboards/AdminDashboard';
import { Sparkles, LayoutDashboard, Calendar } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) return (
    <div className="p-20 text-center animate-pulse">
      <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
      <p className="mt-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Validating Identity...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative pb-40">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" style={{ animationDelay: '2s' }}></div>

      {/* Modern Welcome Header */}
      <div className="mb-16 space-y-6 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-slate-200 rounded-full shadow-sm">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Authenticated Global Node</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none">
              Console.<span className="text-indigo-600">Overview</span>
            </h1>
            <p className="text-slate-500 font-medium text-lg">
              Synchronized as <span className="font-black text-slate-900 uppercase tracking-tight">{user.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">System Role</p>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white rounded-xl shadow-xl shadow-indigo-100 border border-indigo-500">
                <span className="text-[10px] font-black uppercase tracking-widest">{user.role}</span>
              </div>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-[24px] shadow-sm flex items-center gap-3">
               <Calendar className="w-5 h-5 text-indigo-500" />
               <span className="text-xs font-black text-slate-700 uppercase tracking-widest">
                 {new Date().toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' })}
               </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 space-y-10">
        {user.role === 'Researcher' && <ResearcherDashboard />}
        {user.role === 'Reviewer' && <ReviewerDashboard />}
        {user.role === 'Editor' && <EditorDashboard />}
        {(user.role === 'Admin' || user.role === 'Super Admin') && <AdminDashboard />}
      </div>
    </div>
  );
};

export default Dashboard;
