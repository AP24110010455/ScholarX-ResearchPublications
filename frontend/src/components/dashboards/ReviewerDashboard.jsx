import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FileText, Clock, CheckCircle, ArrowRight, Zap, Star, ShieldAlert, BookOpen } from 'lucide-react';

const ReviewerDashboard = () => {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPapers = async () => {
      try {
        const { data } = await api.get('/papers');
        setPapers(data);
      } catch (err) {
        console.error('Failed to fetch assigned papers');
      } finally {
        setLoading(false);
      }
    };
    fetchPapers();
  }, []);

  if (loading) return (
    <div className="p-20 text-center animate-pulse">
      <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mx-auto"></div>
      <p className="mt-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Loading Assignments...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-fade-in-up">
      {/* Reviewer Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-8 bg-slate-900 border-none shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Zap className="w-20 h-20 text-indigo-400" />
          </div>
          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Pending Evals</p>
          <h4 className="text-4xl font-black text-white">{papers.filter(p => p.status === 'Under Review').length}</h4>
          <p className="text-slate-400 text-xs font-bold mt-4">Average TAT: 4.2 Days</p>
        </div>
        <div className="glass-card p-8 border-none shadow-xl bg-white relative overflow-hidden group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Completed Reviews</p>
          <h4 className="text-4xl font-black text-slate-900">{papers.filter(p => p.status !== 'Under Review').length}</h4>
          <p className="text-emerald-600 text-xs font-black mt-4 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Integrity Verified
          </p>
        </div>
        <div className="glass-card p-8 border-none shadow-xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white group">
          <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">Reputation Score</p>
          <div className="flex items-center gap-2">
            <h4 className="text-4xl font-black">4.9</h4>
            <div className="flex text-amber-400">
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
              <Star className="w-5 h-5 fill-current" />
            </div>
          </div>
          <p className="text-indigo-200 text-[10px] font-black uppercase tracking-widest mt-4">Top 5% of Board</p>
        </div>
      </div>

      {/* Certification Badges */}
      <div className="flex flex-wrap items-center gap-4 bg-white/50 p-6 rounded-[32px] border border-slate-100 shadow-inner">
         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-4">Board Certifications:</p>
         {[
           { label: 'Peer Gold', color: 'bg-amber-100 text-amber-700 border-amber-200' },
           { label: 'Rapid Responder', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
           { label: 'Integrity Shield', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
         ].map((badge, i) => (
           <div key={i} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border shadow-sm flex items-center gap-2 ${badge.color}`}>
              <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
              {badge.label}
           </div>
         ))}
      </div>

      {/* Assignment Queue */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Assignment Queue</h3>
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{papers.length} TOTAL ASSIGNED</span>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {papers.length === 0 ? (
            <div className="glass-card p-20 text-center border-dashed border-2">
               <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
               <p className="text-slate-400 font-black text-xs uppercase tracking-widest">No active assignments detected</p>
            </div>
          ) : (
            papers.map((paper) => (
              <div key={paper._id} className="glass-card group hover:shadow-2xl transition-all duration-500 overflow-hidden border border-slate-100">
                <div className="flex flex-col md:flex-row">
                  <div className="p-8 flex-1 space-y-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        paper.status === 'Under Review' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                      }`}>
                        {paper.status}
                      </span>
                      <span className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <Clock className="w-3.5 h-3.5" />
                        Deadline: {new Date(new Date(paper.submissionDate).getTime() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">{paper.title}</h4>
                      <p className="text-slate-500 font-medium text-sm mt-2 line-clamp-2">{paper.abstract}</p>
                    </div>
                    <div className="flex items-center gap-4 pt-4 border-t border-slate-50">
                       <div className="flex items-center gap-2">
                         <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center font-black text-xs text-slate-500">
                           {paper.authorId?.name?.charAt(0)}
                         </div>
                         <p className="text-xs font-bold text-slate-600">{paper.authorId?.name}</p>
                       </div>
                       <div className="h-4 w-px bg-slate-200"></div>
                       <div className="flex items-center gap-2">
                         <FileText className="w-4 h-4 text-slate-400" />
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{paper.researchField || 'General Research'}</p>
                       </div>
                    </div>
                  </div>
                  <div className="bg-slate-50 md:w-64 p-8 flex flex-col justify-center gap-4 border-l border-slate-100">
                    <Link 
                      to={`/papers/${paper._id}`} 
                      className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-indigo-600 transition-all flex items-center justify-center gap-3"
                    >
                      Audit Hub <ArrowRight className="w-4 h-4" />
                    </Link>
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Review Confidence</p>
                       <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 w-[85%]"></div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Reviewer Guidelines Panel */}
      <div className="glass-card bg-indigo-50 border-indigo-100 p-8 flex flex-col md:flex-row items-center gap-8">
         <div className="w-16 h-16 rounded-3xl bg-white text-indigo-600 flex items-center justify-center shadow-xl shadow-indigo-100">
           <ShieldAlert className="w-8 h-8" />
         </div>
         <div className="flex-1 space-y-2 text-center md:text-left">
           <h4 className="text-lg font-black text-indigo-900 uppercase tracking-tight">Integrity Protocol</h4>
           <p className="text-sm font-medium text-indigo-700 leading-relaxed">
             Maintain double-blind standards. Do not attempt to contact authors directly. Your evaluation should be based solely on methodology and empirical significance.
           </p>
         </div>
         <button className="whitespace-nowrap px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all">
           Full Guidelines
         </button>
      </div>
    </div>
  );
};

export default ReviewerDashboard;
