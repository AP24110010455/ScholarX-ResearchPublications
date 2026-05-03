import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FileText, UserPlus, Shield, Activity, Clock, CheckCircle, AlertCircle, ArrowRight, Gavel, Users, Sparkles } from 'lucide-react';

const EditorDashboard = () => {
  const [papers, setPapers] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [papersRes, usersRes] = await Promise.all([
          api.get('/papers'),
          api.get('/users/reviewers')
        ]);
        setPapers(papersRes.data);
        setReviewers(usersRes.data);
      } catch (err) {
        console.error('Failed to fetch editor data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="p-20 text-center animate-pulse">
      <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
      <p className="mt-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Journal Authority Sync...</p>
    </div>
  );

  const pendingAssignments = papers.filter(p => p.status === 'Submitted');
  const activeReviews = papers.filter(p => p.status === 'Under Review');

  return (
    <div className="space-y-12 animate-fade-in-up">
      {/* Editor's Focus Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-8 bg-indigo-600 text-white border-none shadow-2xl shadow-indigo-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Gavel className="w-20 h-20" />
          </div>
          <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">Needs Assignment</p>
          <h4 className="text-4xl font-black">{pendingAssignments.length}</h4>
          <p className="text-indigo-200 text-xs font-bold mt-4">Critical Priority Path</p>
        </div>
        <div className="glass-card p-8 bg-white border-none shadow-xl relative overflow-hidden group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">In Peer Review</p>
          <h4 className="text-4xl font-black text-slate-900">{activeReviews.length}</h4>
          <p className="text-amber-600 text-[10px] font-black uppercase tracking-widest mt-4 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Monitoring Sync
          </p>
        </div>
        <div className="glass-card p-8 bg-white border-none shadow-xl relative overflow-hidden group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Active Reviewers</p>
          <h4 className="text-4xl font-black text-slate-900">{reviewers.length}</h4>
          <p className="text-indigo-600 text-[10px] font-black uppercase tracking-widest mt-4">Verified Board Members</p>
        </div>
      </div>

      {/* Editor's Workflow Queue */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Editorial Queue</h3>
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Decision Required</span>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {papers.filter(p => ['Submitted', 'Under Review', 'Revision Required'].includes(p.status)).map((paper) => (
            <div key={paper._id} className="glass-card group hover:shadow-2xl transition-all duration-500 overflow-hidden border border-slate-100">
              <div className="flex flex-col md:flex-row">
                <div className="p-8 flex-1 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      paper.status === 'Submitted' ? 'bg-indigo-50 text-indigo-600 border-indigo-200' :
                      paper.status === 'Under Review' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                      'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {paper.status}
                    </span>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      Submitted {new Date(paper.submissionDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">{paper.title}</h4>
                    <p className="text-slate-500 font-medium text-sm mt-1">Author: {paper.authorId?.name}</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {paper.reviewers?.length || 0} Reviewers Assigned
                        </span>
                     </div>
                  </div>
                </div>
                <div className="bg-slate-50 md:w-64 p-8 flex flex-col justify-center border-l border-slate-100">
                  <Link 
                    to={`/papers/${paper._id}`} 
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-indigo-600 transition-all flex items-center justify-center gap-3"
                  >
                    Manage Flow <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Recommendations */}
      <div className="glass-card p-10 bg-slate-900 border-none shadow-2xl relative overflow-hidden">
         <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
         <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="flex-1 space-y-6">
               <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-500/20 text-indigo-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/30">
                 <Sparkles className="w-3.5 h-3.5" />
                 AI Editorial Recommendation
               </div>
               <h3 className="text-3xl font-black text-white tracking-tight">Expand Your Board.</h3>
               <p className="text-slate-400 font-medium text-lg leading-relaxed max-w-xl">
                 Our neural network suggests adding 3 new experts in <span className="text-indigo-400 font-bold">Quantum Mechanics</span> to handle the current submission surge.
               </p>
               <div className="flex flex-wrap gap-4 pt-4">
                 <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:scale-105 transition-all">
                   Invite Experts
                 </button>
                 <button className="px-8 py-4 bg-white/5 text-white border border-white/10 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white/10 transition-all">
                   Dismiss Suggestion
                 </button>
               </div>
            </div>
            <div className="w-full md:w-80 h-80 bg-gradient-to-br from-indigo-500 to-purple-700 rounded-[48px] p-8 flex flex-col justify-between shadow-2xl shadow-indigo-500/20">
               <div className="flex justify-between items-start">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest opacity-60">Board Score</p>
                    <p className="text-2xl font-black text-white">98%</p>
                  </div>
               </div>
               <div className="space-y-4">
                  <p className="text-[10px] font-black text-white uppercase tracking-widest">Network Health</p>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                     <div className="h-full bg-white w-[98%] animate-grow"></div>
                  </div>
                  <p className="text-[9px] font-bold text-indigo-100 opacity-60 italic">Optimized by Neural Node 04</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default EditorDashboard;
