import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { FileText, Globe, Activity, ChevronRight, User, Clock, PlusCircle, BarChart3, Users, Zap, TrendingUp, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ResearcherDashboard = () => {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('mine');
  const { user } = useAuth();

  useEffect(() => {
    const fetchPapers = async () => {
      try {
        const { data } = await api.get('/papers');
        setPapers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPapers();
  }, []);

  const myPapers = papers.filter(p => String(p.authorId?._id || p.authorId) === String(user?._id));
  const displayPapers = activeTab === 'mine' ? myPapers : papers;

  const statusColor = {
    'Published': 'text-green-600 bg-green-50 border-green-200',
    'Accepted': 'text-emerald-600 bg-emerald-50 border-emerald-200',
    'Rejected': 'text-red-600 bg-red-50 border-red-200',
    'Revision Required': 'text-amber-600 bg-amber-50 border-amber-200',
    'Under Review': 'text-indigo-600 bg-indigo-50 border-indigo-200',
    'Submitted': 'text-slate-600 bg-slate-50 border-slate-200',
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4 animate-pulse">
      <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black tracking-widest uppercase text-xs">Assembling Your Portfolio...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-fade-in-up pb-32">
      {/* Premium Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="glass-card p-8 bg-slate-900 border-none shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <FileText className="w-20 h-20 text-indigo-400" />
          </div>
          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">My Manuscripts</p>
          <h4 className="text-4xl font-black text-white leading-none">{myPapers.length}</h4>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4 flex items-center gap-2">
            <TrendingUp className="w-3 h-3" /> +12% Efficiency
          </p>
        </div>
        
        <div className="glass-card p-8 bg-white border-none shadow-xl relative overflow-hidden group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Global Impact</p>
          <h4 className="text-4xl font-black text-slate-900 leading-none">{papers.length}</h4>
          <p className="text-indigo-600 text-[10px] font-black uppercase tracking-widest mt-4">Verified Repositories</p>
        </div>

        <div className="glass-card p-8 bg-white border-none shadow-xl relative overflow-hidden group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Board Citations</p>
          <h4 className="text-4xl font-black text-slate-900 leading-none">248</h4>
          <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest mt-4">Top Tier Distribution</p>
        </div>

        <div className="glass-card p-8 bg-gradient-to-br from-indigo-600 to-purple-700 text-white relative overflow-hidden group">
          <div className="absolute bottom-0 right-0 p-4 opacity-20">
             <PlusCircle className="w-16 h-16" />
          </div>
          <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">New Entry</p>
          <Link to="/submit" className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all mt-2">
            Submit Paper <ArrowRight className="w-3 h-3" />
          </Link>
          <p className="text-indigo-200 text-[10px] font-black uppercase tracking-widest mt-4 opacity-60 italic">Deadline: 14 May 2024</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Feed Area */}
        <div className="lg:col-span-2 space-y-8">
           <div className="flex bg-slate-100 p-1 rounded-2xl w-fit">
            <button
              onClick={() => setActiveTab('mine')}
              className={`flex items-center gap-3 px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${
                activeTab === 'mine' 
                  ? 'bg-white text-indigo-600 shadow-xl' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <User className="w-3.5 h-3.5" /> My Portfolio
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-3 px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${
                activeTab === 'all' 
                  ? 'bg-white text-indigo-600 shadow-xl' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> Global Feed
            </button>
          </div>

          <div className="space-y-6">
            {displayPapers.length === 0 ? (
              <div className="glass-card p-24 text-center space-y-6 border-dashed border-2">
                <FileText className="w-12 h-12 text-slate-200 mx-auto" />
                <p className="font-black text-slate-400 text-xs uppercase tracking-widest">No manuscripts detected in this node</p>
                <Link to="/submit" className="btn-primary py-4 px-10">Initiate First Submission</Link>
              </div>
            ) : (
              displayPapers.map((paper) => (
                <div key={paper._id} className="glass-card group hover:shadow-2xl transition-all duration-500 border border-slate-100 bg-white/50 hover:bg-white overflow-hidden relative">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600 scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-500"></div>
                  <div className="p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex flex-wrap items-center gap-3">
                         <span className="text-[9px] font-black uppercase tracking-widest bg-slate-900 text-white px-3 py-1.5 rounded-lg">ID_{paper._id.slice(-6)}</span>
                         <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${statusColor[paper.status] || 'bg-slate-100 text-slate-500'}`}>
                            {paper.status}
                         </span>
                      </div>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight leading-tight group-hover:text-indigo-600 transition-colors">
                        {paper.title}
                      </h4>
                      <div className="flex items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                         <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-indigo-400" /> {new Date(paper.submissionDate).toLocaleDateString()}</span>
                         <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-indigo-400" /> {paper.researchField || 'General'}</span>
                      </div>
                    </div>
                    <Link to={`/papers/${paper._id}`} className="p-4 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                      <ChevronRight className="w-6 h-6" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Side Panel: Insights */}
        <div className="space-y-10">
           <div className="glass-card p-8 space-y-6">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                <h5 className="text-xs font-black text-slate-900 uppercase tracking-widest">Submission Insights</h5>
              </div>
              <div className="space-y-6">
                 {[
                   { label: 'Review Latency', val: 'Minimal', color: 'bg-emerald-500' },
                   { label: 'Peer Acceptance', val: 'High', color: 'bg-indigo-500' },
                   { label: 'Citation Growth', val: '+24%', color: 'bg-purple-500' },
                 ].map((stat, i) => (
                   <div key={i} className="space-y-2">
                     <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                       <span>{stat.label}</span>
                       <span className="text-slate-900">{stat.val}</span>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                       <div className={`h-full ${stat.color} w-[70%]`}></div>
                     </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="glass-card p-8 bg-slate-900 border-none shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Users className="w-20 h-20 text-white" />
              </div>
              <h5 className="text-xs font-black text-white uppercase tracking-widest mb-4">Board Recommendations</h5>
              <div className="space-y-4 relative z-10">
                 {[1, 2, 3].map(i => (
                   <div key={i} className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all cursor-pointer">
                     <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-black text-xs">A{i}</div>
                     <div className="min-w-0">
                       <p className="text-[10px] font-black text-white uppercase tracking-tight truncate">Dr. Sarah Jenkins</p>
                       <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Quantum Ethics</p>
                     </div>
                   </div>
                 ))}
              </div>
              <button className="w-full mt-6 py-3 bg-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all">
                Expand Network
              </button>
           </div>
        </div>
      </div>

      {/* Global Impact Visualization */}
      <div className="glass-card p-10 bg-white border-none shadow-2xl relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
            <Globe className="w-64 h-64 text-indigo-600" />
         </div>
         <div className="relative z-10 space-y-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                    <Activity className="w-3.5 h-3.5" />
                    Neural Link: Active
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Academic Footprint</h3>
               </div>
               <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Reach</p>
                    <p className="text-xl font-black text-slate-900">14.2k Reads</p>
                  </div>
                  <div className="w-px h-10 bg-slate-100"></div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">H-Index (Est.)</p>
                    <p className="text-xl font-black text-indigo-600">08</p>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {[
                 { label: 'Citation Velocity', val: '+42%', desc: 'Accelerating in Quantum Fields', icon: Zap },
                 { label: 'Peer Acceptance', val: '92%', desc: 'Top Decile Performance', icon: CheckCircle },
                 { label: 'Network Growth', val: '+12', desc: 'New Global Collaborators', icon: Users },
               ].map((card, i) => (
                 <div key={i} className="p-8 bg-slate-50 rounded-[40px] border border-slate-100 space-y-4 hover:bg-white hover:shadow-xl transition-all duration-500">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-indigo-600">
                       <card.icon className="w-6 h-6" />
                    </div>
                    <div>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{card.label}</p>
                       <h4 className="text-3xl font-black text-slate-900">{card.val}</h4>
                       <p className="text-xs font-medium text-slate-500 mt-2">{card.desc}</p>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};

export default ResearcherDashboard;
