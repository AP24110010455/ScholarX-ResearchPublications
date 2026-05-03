import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FileText, Download, CheckCircle, XCircle, Clock, UserPlus, Eye, Calendar, Tag, Shield, MessageSquare, Send, UploadCloud, ArrowRight } from 'lucide-react';

const PaperDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [paper, setPaper] = useState(null);
  const [versions, setVersions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revisionMode, setRevisionMode] = useState('upload');
  
  const [comments, setComments] = useState('');
  const [decision, setDecision] = useState('Pending');
  const [status, setStatus] = useState('');
  const [reviewersList, setReviewersList] = useState([]);
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);
  const [previewFileId, setPreviewFileId] = useState(null);
  const [previewContent, setPreviewContent] = useState(null);
  const [revisionFile, setRevisionFile] = useState(null);
  const [uploadingRevision, setUploadingRevision] = useState(false);
  const [revisionContent, setRevisionContent] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showCiteModal, setShowCiteModal] = useState(false);
  const [inviteData, setInviteData] = useState({ name: '', email: '' });
  const [newComment, setNewComment] = useState('');
  const [discussion, setDiscussion] = useState([]);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const { data } = await api.get(`/comments/${id}`);
        setDiscussion(data);
      } catch (err) {
        console.error('Failed to fetch discussion node');
      }
    };
    if (id) fetchComments();
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const { data } = await api.post('/comments', { paperId: id, content: newComment });
      setDiscussion([data, ...discussion]);
      setNewComment('');
      showToast('Discussion node synchronized!');
    } catch {
      showToast('Failed to post comment', true);
    }
  };

  const handleAddCoAuthor = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/papers/${id}/coauthors`, inviteData);
      setPaper({ ...paper, coAuthors: data.coAuthors });
      setInviteData({ name: '', email: '' });
      setShowInviteModal(false);
      showToast('Co-author synchronization complete!');
    } catch {
      showToast('Failed to invite collaborator', true);
    }
  };

  const showToast = (msg, isError = false) => {
    setToastMsg({ msg, isError });
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [paperRes, reviewRes] = await Promise.all([
          api.get(`/papers/${id}`),
          api.get(`/reviews/${id}`)
        ]);
        setPaper(paperRes.data.paper);
        setStatus(paperRes.data.paper.status);
        setSelectedReviewers(paperRes.data.paper.reviewers?.map(r => r._id || r) || []);
        setVersions(paperRes.data.versions);
        setReviews(reviewRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  useEffect(() => {
    const canAssign = user?.role === 'Editor' || user?.role === 'Admin' || user?.role === 'Super Admin';
    if (canAssign) {
      api.get('/users/reviewers').then(r => setReviewersList(r.data)).catch(console.error);
    }
  }, [user]);

  const handleDownload = (fileId) => {
    window.open(`http://localhost:5000/api/papers/download/${fileId}`, '_blank');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', { paperId: id, comments, decision });
      setComments('');
      setDecision('Pending');
      showToast('Evaluation submitted successfully!');
      const reviewRes = await api.get(`/reviews/${id}`);
      setReviews(reviewRes.data);
    } catch {
      showToast('Access denied or system error', true);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/papers/${id}`, { status, reviewers: selectedReviewers });
      showToast('Manuscript state updated!');
      setPaper(prev => ({ ...prev, status }));
    } catch {
      showToast('Update failed', true);
    }
  };

  const toggleReviewer = (reviewerId) => {
    setSelectedReviewers(prev =>
      prev.includes(reviewerId)
        ? prev.filter(r => r !== reviewerId)
        : [...prev, reviewerId]
    );
  };

  const handleRevisionUpload = async (e) => {
    e.preventDefault();
    if (revisionMode === 'upload' && !revisionFile) return;
    if (revisionMode === 'write' && !revisionContent.trim()) return;

    setUploadingRevision(true);
    const formData = new FormData();
    if (revisionMode === 'upload') {
      formData.append('file', revisionFile);
    } else {
      formData.append('content', revisionContent);
    }

    try {
      await api.post(`/papers/${id}/revision`, formData);
      showToast('Manuscript revision committed!');
      const paperRes = await api.get(`/papers/${id}`);
      setPaper(paperRes.data.paper);
      setVersions(paperRes.data.versions);
      setRevisionFile(null);
      setRevisionContent('');
    } catch {
      showToast('Revision update failed', true);
    } finally {
      setUploadingRevision(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4 animate-pulse">
      <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black tracking-widest uppercase text-xs">Retrieving Manuscript Assets...</p>
    </div>
  );

  if (!paper) return <div className="max-w-7xl mx-auto px-4 py-20 text-center font-black text-slate-400 uppercase tracking-widest">Manuscript Not Found</div>;

  const canReview = user?.role === 'Reviewer' || user?.role === 'Editor';
  const canManageStatus = user?.role === 'Admin' || user?.role === 'Super Admin' || user?.role === 'Editor';

  const statusColor = {
    'Published': 'bg-green-100 text-green-700 border-green-200',
    'Accepted': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Rejected': 'bg-red-100 text-red-700 border-red-200',
    'Revision Required': 'bg-amber-100 text-amber-700 border-amber-200',
    'Under Review': 'bg-indigo-100 text-indigo-700 border-indigo-200',
    'Submitted': 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-32 animate-fade-in-up">
      {/* Toast Notification */}
      {toastMsg && (
        <div className={`fixed top-24 right-8 z-[60] flex items-center gap-4 px-6 py-4 rounded-3xl shadow-2xl border font-black text-xs uppercase tracking-widest transition-all animate-fade-in ${
          toastMsg.isError ? 'bg-white border-red-200 text-red-600 shadow-red-100' : 'bg-white border-green-200 text-green-600 shadow-green-100'
        }`}>
          {toastMsg.isError ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          {toastMsg.msg}
        </div>
      )}

      {/* Header & Abstract */}
      <div className="glass-card overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
        <div className="p-8 md:p-12 space-y-8">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                <div className="space-y-4 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border ${statusColor[paper.status] || 'bg-slate-100 text-slate-700'}`}>
                      {paper.status || 'Pending Verification'}
                    </span>
                    <span className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(paper.submissionDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter leading-[1.1]">{paper.title}</h1>
                  <div className="flex items-center gap-3 pt-2">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-lg shadow-indigo-100">
                      {paper.authorId?.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Principal Investigator</p>
                      <p className="text-sm font-bold text-slate-800">{paper.authorId?.name || 'Academic Scholar'}</p>
                    </div>
                  </div>

                  {/* Co-Authors / Collaborators */}
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    {paper.coAuthors?.map((co, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-xl border border-slate-200">
                        <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-[10px] font-black text-slate-400 shadow-sm">
                          {co.name.charAt(0)}
                        </div>
                        <span className="text-[10px] font-bold text-slate-600">{co.name}</span>
                      </div>
                    ))}
                    {String(paper.authorId?._id || paper.authorId) === String(user?._id) && (
                      <button 
                        onClick={() => setShowInviteModal(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 hover:bg-indigo-100 transition-all group"
                      >
                        <UserPlus className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Invite Collaborator</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {paper.status === 'Published' && (
                    <button 
                      onClick={() => setShowCiteModal(true)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-white border border-slate-200 rounded-[20px] text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 shadow-sm transition-all"
                    >
                      <Sparkles className="w-4 h-4" /> Cite Manuscript
                    </button>
                  )}
                  {previewContent && (
                    <button 
                      onClick={() => {
                        const win = window.open('', '_blank');
                        win.document.write(`<html><head><title>${paper.title}</title><style>body{font-family:sans-serif;padding:50px;line-height:1.6;}h1{margin-bottom:10px;}p{margin-bottom:20px;}</style></head><body><h1>${paper.title}</h1><h3>${paper.authorId?.name}</h3><hr/>${previewContent.split('\n').map(p => `<p>${p}</p>`).join('')}</body></html>`);
                        win.document.close();
                        win.print();
                      }}
                      className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 text-white rounded-[20px] text-xs font-black uppercase tracking-widest hover:bg-indigo-600 shadow-xl transition-all"
                    >
                      <Download className="w-4 h-4" /> Journal Layout
                    </button>
                  )}
                </div>
              </div>

          <div className="space-y-4 bg-slate-50/50 p-8 rounded-[32px] border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-indigo-500" />
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Abstract Overview</h3>
            </div>
            <p className="text-base text-slate-700 leading-relaxed font-medium">{paper.abstract}</p>
            
            {paper.keywords?.length > 0 && (
              <div className="pt-6 border-t border-slate-100 mt-6">
                <div className="flex flex-wrap gap-2">
                  {paper.keywords.map((kw, i) => (
                    <span key={i} className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white border border-slate-200 text-slate-500 shadow-sm hover:border-indigo-200 transition-colors cursor-default">
                      <Tag className="w-3 h-3 inline mr-2 opacity-50" />
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Left Column: Versions & Reviews */}
        <div className="lg:col-span-2 space-y-10">
          {/* Versions */}
          <div className="glass-card overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/30 flex items-center gap-3">
              <div className="p-2 bg-white rounded-xl shadow-sm">
                <Shield className="w-5 h-5 text-indigo-600" />
              </div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Manuscript Assets</h3>
            </div>
            {versions.length === 0 ? (
              <div className="p-20 text-center space-y-2">
                <FileText className="w-10 h-10 text-slate-200 mx-auto" />
                <p className="text-slate-400 text-xs font-black uppercase tracking-widest">No versions recorded</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-50">
                {versions.map(v => (
                  <li key={v._id} className="p-8 hover:bg-slate-50/50 transition-all group">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                          <FileText className="h-7 w-7" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 uppercase tracking-widest">Version 0{v.versionNumber}</p>
                          <p className="text-xs font-bold text-slate-400 mt-1">Uploaded {new Date(v.uploadedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        {v.fileId ? (
                          <button
                            onClick={() => {
                              setPreviewContent(null);
                              setPreviewFileId(previewFileId === v.fileId ? null : v.fileId);
                            }}
                            className={`flex-1 sm:flex-none inline-flex items-center justify-center px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                              previewFileId === v.fileId 
                              ? 'bg-slate-900 text-white' 
                              : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 shadow-sm'
                            }`}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            {previewFileId === v.fileId ? 'Close' : 'Preview'}
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setPreviewFileId(null);
                              setPreviewContent(previewContent === v.content ? null : v.content);
                            }}
                            className={`flex-1 sm:flex-none inline-flex items-center justify-center px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                              previewContent === v.content 
                              ? 'bg-slate-900 text-white' 
                              : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 shadow-sm'
                            }`}
                          >
                            <Book className="mr-2 h-4 w-4" />
                            {previewContent === v.content ? 'Close' : 'Read Content'}
                          </button>
                        )}
                        {v.fileId && (
                          <button
                            onClick={() => handleDownload(v.fileId)}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 shadow-sm transition-all"
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Fetch
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            
            {previewFileId && (
              <div className="p-8 bg-slate-900 border-t border-slate-800 animate-fade-in-up">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                    <h4 className="text-white text-xs font-black uppercase tracking-[0.2em]">Manuscript Inspection Mode</h4>
                  </div>
                  <button onClick={() => setPreviewFileId(null)} className="text-slate-500 hover:text-white transition-colors">
                    <XCircle className="w-7 h-7" />
                  </button>
                </div>
                <div className="w-full h-[700px] bg-white rounded-[32px] overflow-hidden shadow-2xl">
                  <iframe src={`http://localhost:5000/api/papers/download/${previewFileId}#toolbar=0`} className="w-full h-full border-none" title="Manuscript"></iframe>
                </div>
              </div>
            )}

            {previewContent && (
              <div className="p-8 bg-white border-t border-slate-100 animate-fade-in-up">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <Book className="w-5 h-5 text-indigo-600" />
                    <h4 className="text-slate-900 text-xs font-black uppercase tracking-[0.2em]">Manuscript Reader Mode</h4>
                  </div>
                  <button onClick={() => setPreviewContent(null)} className="text-slate-400 hover:text-slate-900 transition-colors">
                    <XCircle className="w-7 h-7" />
                  </button>
                </div>
                <div className="bg-slate-50 p-10 md:p-16 rounded-[48px] border border-slate-100 shadow-inner overflow-y-auto max-h-[800px] custom-scrollbar">
                  <div className="max-w-3xl mx-auto space-y-6">
                    {previewContent.split('\n').map((para, i) => (
                      <p key={i} className="text-lg text-slate-700 leading-relaxed font-medium">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className="glass-card overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Peer Evaluations</h3>
              <span className="text-[10px] font-black text-indigo-600 bg-white px-4 py-1.5 rounded-full border border-slate-200 shadow-sm tracking-widest">{reviews.length} RECORDED</span>
            </div>
            {reviews.length === 0 ? (
              <div className="p-20 text-center space-y-3">
                <MessageSquare className="w-10 h-10 text-slate-200 mx-auto" />
                <p className="text-slate-400 text-xs font-black uppercase tracking-widest">No feedback received</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-50">
                {reviews.map(r => (
                  <li key={r._id} className="p-8 space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xs uppercase">
                          {r.reviewerId?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 tracking-tight">
                            {(user?.role === 'Admin' || user?.role === 'Super Admin' || user?.role === 'Editor') ? r.reviewerId?.name : 'Anonymous Reviewer'}
                          </p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(r.reviewDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${
                        r.decision === 'Accept' ? 'bg-green-50 text-green-700 border-green-200' :
                        r.decision === 'Reject' ? 'bg-red-50 text-red-700 border-red-200' :
                        r.decision === 'Revision Required' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {r.decision}
                      </span>
                    </div>
                    <div className="bg-white border border-slate-100 p-6 rounded-[24px] text-sm text-slate-700 leading-relaxed font-medium shadow-sm italic">
                      "{r.comments}"
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Column: Actions */}
        <div className="space-y-10">
          {/* Editorial Panel */}
          {canManageStatus && (
            <div className="glass-card overflow-hidden bg-indigo-600 border-none shadow-indigo-200">
              <div className="px-8 py-6 border-b border-white/10 bg-white/5 text-white flex items-center gap-3">
                <Shield className="h-5 w-5 text-indigo-300" />
                <h3 className="text-lg font-black tracking-tight">Board Actions</h3>
              </div>
              <form onSubmit={handleStatusUpdate} className="p-8 space-y-8">
                <div>
                  <label className="block text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-3">Update Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="block w-full px-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-sm font-bold text-white focus:outline-none focus:ring-4 focus:ring-white/10 transition-all appearance-none cursor-pointer"
                  >
                    <option className="text-slate-900" value="Submitted">Submitted</option>
                    <option className="text-slate-900" value="Under Review">Under Review</option>
                    <option className="text-slate-900" value="Revision Required">Revision Required</option>
                    <option className="text-slate-900" value="Accepted">Accepted</option>
                    <option className="text-slate-900" value="Rejected">Rejected</option>
                    <option className="text-slate-900" value="Published">Published</option>
                  </select>
                </div>

                {reviewersList.length > 0 && (
                  <div>
                    <label className="block text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-4">Board Reviewers ({selectedReviewers.length})</label>
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                      {reviewersList.map(rev => {
                        const isMatch = rev.researchField === paper.researchField;
                        const matchScore = isMatch ? 98 : (rev.researchField === 'General' ? 65 : 42);
                        
                        return (
                          <label key={rev._id} className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all border ${
                            selectedReviewers.includes(rev._id) ? 'bg-white text-indigo-700 border-white shadow-lg' : 'bg-white/5 border-white/10 text-indigo-100 hover:bg-white/10'
                          }`}>
                            <div className="flex items-center gap-3 min-w-0">
                              <input type="checkbox" className="rounded text-indigo-600 focus:ring-0 border-none w-4 h-4" checked={selectedReviewers.includes(rev._id)} onChange={() => toggleReviewer(rev._id)} />
                              <div className="min-w-0">
                                <p className="text-xs font-black uppercase tracking-tight truncate">{rev.name}</p>
                                <p className="text-[9px] font-bold opacity-60 uppercase">{rev.researchField || 'Expert'}</p>
                              </div>
                            </div>
                            <div className="text-right">
                               <p className={`text-[10px] font-black ${matchScore > 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{matchScore}%</p>
                               <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Match</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button type="submit" className="w-full py-4 bg-white text-indigo-700 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                  Sync State
                </button>
              </form>
            </div>
          )}

          {/* Submission Panel */}
          {canReview && (
            <div className="glass-card overflow-hidden bg-emerald-600 border-none shadow-emerald-200">
              <div className="px-8 py-6 border-b border-white/10 bg-white/5 text-white flex items-center gap-3">
                <Send className="h-5 w-5 text-emerald-300" />
                <h3 className="text-lg font-black tracking-tight">Review Entry</h3>
              </div>
              <form onSubmit={handleReviewSubmit} className="p-8 space-y-8">
                <div>
                  <label className="block text-[10px] font-black text-emerald-200 uppercase tracking-widest mb-3">Decision</label>
                  <select value={decision} onChange={(e) => setDecision(e.target.value)} className="block w-full px-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-sm font-bold text-white focus:outline-none focus:ring-4 focus:ring-white/10 appearance-none cursor-pointer">
                    <option className="text-slate-900" value="Pending">Pending</option>
                    <option className="text-slate-900" value="Revision Required">Revision</option>
                    <option className="text-slate-900" value="Accept">Accept</option>
                    <option className="text-slate-900" value="Reject">Reject</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-emerald-200 uppercase tracking-widest mb-3">Narrative Feedback</label>
                  <textarea required rows={6} value={comments} onChange={(e) => setComments(e.target.value)} className="block w-full bg-white/10 border border-white/20 rounded-2xl py-4 px-5 text-sm font-bold text-white placeholder-emerald-200/50 focus:outline-none focus:ring-4 focus:ring-white/10 transition-all resize-none" placeholder="Enter findings..." />
                </div>
                <button type="submit" className="w-full py-4 bg-white text-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                  Commit Review
                </button>
              </form>
            </div>
          )}

          {/* Author Revision Panel */}
          {String(paper.authorId?._id || paper.authorId) === String(user?._id) && (
            <div className="glass-card overflow-hidden bg-slate-900 border-none shadow-2xl">
              <div className="px-8 py-6 border-b border-white/10 bg-white/5 text-white flex items-center gap-3">
                <UploadCloud className="h-5 w-5 text-indigo-400" />
                <h3 className="text-lg font-black tracking-tight">Submit Revision</h3>
              </div>
              <form onSubmit={handleRevisionUpload} className="p-8 space-y-8">
                <div className="flex p-1 bg-white/10 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setRevisionMode('upload')}
                    className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      revisionMode === 'upload' ? 'bg-white text-indigo-600' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Upload PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevisionMode('write')}
                    className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      revisionMode === 'write' ? 'bg-white text-indigo-600' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Compose Online
                  </button>
                </div>

                {revisionMode === 'upload' ? (
                  <div className={`relative flex justify-center px-8 py-10 border-2 border-dashed rounded-[32px] transition-all group ${
                    revisionFile ? 'bg-indigo-500/10 border-indigo-500' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30'
                  }`}>
                    <div className="space-y-4 text-center">
                      <div className={`mx-auto h-12 w-12 rounded-2xl flex items-center justify-center transition-all ${
                        revisionFile ? 'bg-indigo-500 text-white shadow-xl' : 'bg-white/10 text-slate-500'
                      }`}>
                        <FileText className="h-6 w-6" />
                      </div>
                      <label htmlFor="revision-upload" className="cursor-pointer">
                        <span className="text-xs font-black text-white uppercase tracking-widest hover:text-indigo-400 transition-colors">
                          {revisionFile ? 'Change File' : 'Select PDF'}
                        </span>
                        <input id="revision-upload" type="file" className="sr-only" accept="application/pdf" onChange={(e) => setRevisionFile(e.target.files[0])} />
                      </label>
                      {revisionFile && <p className="text-[10px] text-indigo-300 font-bold truncate">{revisionFile.name}</p>}
                    </div>
                  </div>
                ) : (
                  <textarea
                    required rows={8} value={revisionContent} onChange={(e) => setRevisionContent(e.target.value)}
                    className="block w-full bg-white/10 border border-white/10 rounded-2xl py-4 px-5 text-sm font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-white/5 transition-all resize-none"
                    placeholder="Provide your manuscript updates here..."
                  />
                )}

                <button
                  type="submit"
                  disabled={uploadingRevision || (revisionMode === 'upload' ? !revisionFile : !revisionContent.trim())}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                >
                  {uploadingRevision ? 'Committing...' : 'Commit Revision'}
                </button>
              </form>
            </div>
          )}
      </div>
      </div>


      {/* Peer Discussion Node */}
      <div className="glass-card overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <MessageSquare className="w-5 h-5 text-indigo-600" />
             <h3 className="text-lg font-black text-slate-900 tracking-tight">Peer Discussion Node</h3>
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Discourse</span>
        </div>
        <div className="p-8 space-y-8">
           <form onSubmit={handleAddComment} className="relative">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Contribute to the academic discourse..."
                className="w-full px-6 py-6 bg-slate-50 border border-slate-100 rounded-[32px] text-sm font-medium placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all resize-none"
                rows={3}
              />
              <button 
                type="submit"
                className="absolute right-4 bottom-4 p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
           </form>

           <div className="space-y-6">
              {discussion.length === 0 ? (
                 <div className="text-center py-10">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No discourse nodes recorded yet.</p>
                 </div>
              ) : discussion.map((item) => (
                <div key={item._id} className="flex gap-4 p-6 bg-white border border-slate-100 rounded-[32px] shadow-sm animate-fade-in">
                   <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center font-black text-indigo-400 text-xs shrink-0">
                     {item.userId?.name?.charAt(0)}
                   </div>
                   <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                         <p className="text-sm font-black text-slate-900">{item.userId?.name}</p>
                         <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg uppercase tracking-widest border border-indigo-100">
                           {item.userId?.role || 'Verified Researcher'}
                         </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed font-medium break-words">{item.content}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-2">
                        {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      </p>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Citation Auto-Pilot Modal */}
      {showCiteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowCiteModal(false)}></div>
          <div className="relative w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="p-8 bg-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-indigo-200" />
                <h3 className="text-xl font-black tracking-tight uppercase">Citation Auto-Pilot</h3>
              </div>
              <button onClick={() => setShowCiteModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="p-10 space-y-8">
               {[
                 { label: 'APA 7th Edition', content: `${paper.authorId?.name || 'Author'}. (${new Date(paper.submissionDate).getFullYear()}). ${paper.title}. ResearchHub Journal Node.` },
                 { label: 'MLA 9th Edition', content: `${paper.authorId?.name || 'Author'}. "${paper.title}." ResearchHub, ${new Date(paper.submissionDate).getFullYear()}.` },
                 { label: 'Chicago Style', content: `${paper.authorId?.name || 'Author'}. "${paper.title}." ResearchHub (${new Date(paper.submissionDate).getFullYear()}).` },
               ].map((cite, i) => (
                 <div key={i} className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{cite.label}</p>
                    <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl relative group">
                       <p className="text-sm font-medium text-slate-700 leading-relaxed italic pr-12">"{cite.content}"</p>
                       <button 
                         onClick={() => {
                           navigator.clipboard.writeText(cite.content);
                           showToast('Snippet copied to clipboard!');
                         }}
                         className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 shadow-sm transition-all"
                       >
                         <Download className="w-4 h-4" />
                       </button>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      )}

      <div className="invite-modal-placeholder"></div>


      {/* Invite Collaborator Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowInviteModal(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="p-8 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UserPlus className="w-6 h-6 text-indigo-400" />
                <h3 className="text-xl font-black tracking-tight">Expand Research Network</h3>
              </div>
              <button onClick={() => setShowInviteModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddCoAuthor} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Collaborator Name</label>
                <input
                  required
                  type="text"
                  value={inviteData.name}
                  onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                  placeholder="e.g. Dr. Alexander Thorne"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Institutional Email</label>
                <input
                  required
                  type="email"
                  value={inviteData.email}
                  onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                  placeholder="name@university.edu"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all"
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-105 transition-all"
              >
                Send Partnership Invitation
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaperDetails;
