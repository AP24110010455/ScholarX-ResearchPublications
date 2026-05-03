import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { UploadCloud, FileText, Sparkles, ArrowRight, X, PenTool, Book } from 'lucide-react';

const SubmitPaper = () => {
  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');
  const [keywords, setKeywords] = useState('');
  const [researchField, setResearchField] = useState('');
  const [file, setFile] = useState(null);
  const [content, setContent] = useState('');
  const [submissionMode, setSubmissionMode] = useState('upload'); // 'upload' or 'write'
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 50 * 1024 * 1024) {
        setError('File size must be under 50MB');
        setFile(null);
      } else {
        setError('');
        setFile(selectedFile);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (submissionMode === 'upload' && !file) {
      setError('Please upload a PDF file representing your manuscript.');
      return;
    }
    if (submissionMode === 'write' && !content.trim()) {
      setError('Please write your manuscript content.');
      return;
    }
    
    setIsLoading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('abstract', abstract);
    formData.append('keywords', keywords);
    formData.append('researchField', researchField);
    
    if (submissionMode === 'upload' && file) {
      formData.append('file', file);
    } else {
      formData.append('content', content);
    }

    try {
      await api.post('/papers', formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit paper');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-32 animate-fade-in-up">
      <div className="glass-card overflow-hidden">
        {/* Header section */}
        <div className="px-8 py-12 sm:p-16 border-b border-slate-100 bg-slate-50/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
          
          <div className="relative space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-200">
              <Sparkles className="w-3.5 h-3.5" />
              Manuscript Submission Portal
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-tight">Share Your <br />Breakthrough.</h2>
            <p className="text-slate-500 font-medium max-w-lg leading-relaxed">
              Submit your research for rigorous peer review. Choose to upload a PDF or compose your manuscript directly within our premium editor.
            </p>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-100 p-4 mx-8 mt-8 rounded-2xl flex items-center gap-3 animate-shake">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <p className="text-xs font-bold text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-8 sm:p-16 space-y-12">
          <div className="space-y-10">
            {/* Metadata Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Manuscript Title</label>
                <input
                  type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                  className="block w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-300 transition-all"
                  placeholder="The Future of Quantum Computing"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Research Field</label>
                <input
                  type="text" required value={researchField} onChange={(e) => setResearchField(e.target.value)}
                  className="block w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-300 transition-all"
                  placeholder="e.g., Computational Biology"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Executive Summary (Abstract)</label>
              <textarea
                required rows={4} value={abstract} onChange={(e) => setAbstract(e.target.value)}
                className="block w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-300 transition-all resize-none"
                placeholder="Briefly describe your methodology, results, and conclusion..."
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Search Keywords</label>
              <input
                type="text" required value={keywords} onChange={(e) => setKeywords(e.target.value)}
                className="block w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-300 transition-all"
                placeholder="AI, Machine Learning, Data Analytics (Comma separated)"
              />
            </div>

            {/* Submission Mode Toggle */}
            <div className="pt-6 border-t border-slate-100">
              <div className="flex p-1.5 bg-slate-100 rounded-[24px] w-fit">
                <button
                  type="button"
                  onClick={() => setSubmissionMode('upload')}
                  className={`flex items-center gap-2 px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                    submissionMode === 'upload' ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <UploadCloud className="w-4 h-4" />
                  Upload PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSubmissionMode('write')}
                  className={`flex items-center gap-2 px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                    submissionMode === 'write' ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  Compose Online
                </button>
              </div>
            </div>

            {/* Dynamic Input Section */}
            <div className="animate-fade-in">
              {submissionMode === 'upload' ? (
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Digital Manuscript (PDF Only)</label>
                  <div className={`relative mt-1 flex justify-center px-8 py-16 border-2 border-dashed rounded-[32px] transition-all group ${
                    file ? 'bg-indigo-50 border-indigo-300' : 'bg-slate-50/50 border-slate-200 hover:bg-indigo-50 hover:border-indigo-200'
                  }`}>
                    <div className="space-y-4 text-center">
                      <div className={`mx-auto h-16 w-16 rounded-2xl flex items-center justify-center transition-all ${
                        file ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white text-slate-300 shadow-sm group-hover:text-indigo-500'
                      }`}>
                        {file ? <FileText className="h-8 w-8" /> : <UploadCloud className="h-8 w-8" />}
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="file-upload" className="cursor-pointer">
                          <span className="text-sm font-black text-slate-900 uppercase tracking-widest hover:text-indigo-600 transition-colors">
                            {file ? 'Change Manuscript' : 'Select PDF File'}
                          </span>
                          <input id="file-upload" type="file" className="sr-only" accept="application/pdf" onChange={handleFileChange} />
                        </label>
                      </div>
                      {file && <p className="text-xs font-bold text-indigo-600 px-4 py-2 bg-white rounded-xl border border-indigo-100 inline-block">{file.name}</p>}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                   <div className="flex items-center justify-between ml-1">
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Manuscript Content</label>
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{content.length} Characters</span>
                   </div>
                   <textarea
                     required value={content} onChange={(e) => setContent(e.target.value)}
                     className="block w-full px-8 py-8 bg-slate-50 border border-slate-100 rounded-[32px] text-base font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-300 transition-all min-h-[500px]"
                     placeholder="Begin drafting your research here. You can use standard formatting..."
                   />
                </div>
              )}
            </div>
          </div>

          <div className="pt-10 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-100">
            <button type="button" onClick={() => navigate(-1)} className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">
              Cancel Process
            </button>
            <button type="submit" disabled={isLoading} className="btn-primary w-full sm:w-auto px-12 group">
              {isLoading ? (
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-3 uppercase tracking-[0.2em] font-black text-xs">
                  Initiate Peer Review <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default SubmitPaper;
