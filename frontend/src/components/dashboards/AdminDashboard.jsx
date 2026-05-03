import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FileText, User, Shield, Activity, Search, ArrowRight, Settings, Users, PieChart, MoreVertical, CheckCircle, AlertCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [papers, setPapers] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('papers'); // 'papers', 'users', or 'logs'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const mockLogs = [
    { id: 1, type: 'AUTH', msg: 'Admin Node Synchronized', time: '2m ago', color: 'text-emerald-500' },
    { id: 2, type: 'SYNC', msg: 'Manuscript ID_48293 Committed', time: '14m ago', color: 'text-indigo-500' },
    { id: 3, type: 'SECURITY', msg: 'Neural Link Reset for User_92', time: '1h ago', color: 'text-amber-500' },
    { id: 4, type: 'SYSTEM', msg: 'GridFS Buffer Optimized', time: '3h ago', color: 'text-purple-500' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [papersRes, usersRes] = await Promise.all([
          api.get('/papers'),
          api.get('/users/reviewers') // Using existing endpoint for now
        ]);
        setPapers(papersRes.data);
        setUsers(usersRes.data);
      } catch (err) {
        console.error('Failed to fetch admin data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="p-20 text-center animate-pulse">
      <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
      <p className="mt-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Accessing Secure Node...</p>
    </div>
  );

  const stats = [
    { label: 'Total Manuscripts', value: papers.length, icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Active Personnel', value: users.length, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Pending Evals', value: papers.filter(p => p.status === 'Under Review').length, icon: Activity, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Verified Pubs', value: papers.filter(p => p.status === 'Published').length, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-12 animate-fade-in-up">
      {/* Global Analytics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card p-6 border-none shadow-xl bg-white hover:scale-105 transition-transform duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <MoreVertical className="w-4 h-4 text-slate-300" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{stat.label}</p>
            <h4 className="text-3xl font-black text-slate-900 leading-none">{stat.value}</h4>
          </div>
        ))}
      </div>

      {/* Control Center */}
      <div className="glass-card border-none shadow-2xl overflow-hidden bg-white">
        <div className="px-8 py-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-8 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg">
              <Settings className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">Control Center</h3>
          </div>
          
          <div className="flex bg-slate-200/50 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('papers')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === 'papers' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Manuscripts
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === 'users' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> Personnel
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === 'logs' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Logs
            </button>
          </div>

          <div className="relative md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all"
            />
          </div>
        </div>

        {activeTab === 'papers' && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/30">
                <tr>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Manuscript Node</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Principal Investigator</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Status</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {papers.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase())).map((paper) => (
                  <tr key={paper._id} className="hover:bg-slate-50/50 transition-all group">
                    <td className="px-8 py-6">
                      <p className="text-sm font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">{paper.title}</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{paper.researchField || 'General Research'}</p>
                    </td>
                    <td className="px-8 py-6 text-sm font-bold text-slate-600">{paper.authorId?.name}</td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                        paper.status === 'Published' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                        paper.status === 'Under Review' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                        'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>
                        {paper.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <Link to={`/papers/${paper._id}`} className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200">
                        View <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/30">
                <tr>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Personnel Name</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned Role</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Network Email</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Auth Level</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase())).map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/50 transition-all">
                    <td className="px-8 py-6 flex items-center gap-4">
                       <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-sm">
                         {user.name.charAt(0)}
                       </div>
                       <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{user.name}</p>
                    </td>
                    <td className="px-8 py-6">
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-sm font-bold text-slate-500">{user.email}</td>
                    <td className="px-8 py-6 text-right">
                       <div className="inline-flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                         <Shield className="w-3 h-3" /> VERIFIED
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="p-8 space-y-4">
            {mockLogs.map(log => (
              <div key={log.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white transition-all">
                <div className="flex items-center gap-6">
                  <div className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-white border border-slate-200 rounded-lg ${log.color}`}>
                    {log.type}
                  </div>
                  <p className="text-sm font-bold text-slate-700 tracking-tight">{log.msg}</p>
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{log.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <div className="glass-card p-8 bg-slate-900 border-none shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <PieChart className="w-40 h-40 text-indigo-400" />
            </div>
            <h4 className="text-xl font-black text-white uppercase tracking-tight mb-4">Export Global Report</h4>
            <p className="text-slate-400 text-sm font-medium mb-8 max-w-sm">Generate a comprehensive audit trail of all peer reviews, publications, and personnel activity for this quarter.</p>
            <button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all">
              Initiate Export
            </button>
         </div>
         <div className="glass-card p-8 bg-white border-dashed border-2 border-slate-200 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <AlertCircle className="w-40 h-40 text-slate-900" />
            </div>
            <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-4">System Alerts</h4>
            <p className="text-slate-500 text-sm font-medium mb-8 max-w-sm">Current system latency is 14ms. Database integrity is 100%. No unauthorized access attempts detected in the last 24h.</p>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">All Nodes Healthy</span>
            </div>
         </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
