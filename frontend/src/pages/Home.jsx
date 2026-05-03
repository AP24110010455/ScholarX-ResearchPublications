import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Search, Download, FileText, ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  const [papers, setPapers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPapers = async () => {
      try {
        const { data } = await api.get('/papers/public');
        setPapers(data);
      } catch (error) {
        console.error('Error fetching papers:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPapers();
  }, []);

  const filteredPapers = papers.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    (p.authorId && p.authorId.name.toLowerCase().includes(search.toLowerCase())) ||
    (p.keywords && p.keywords.some(k => k.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <div className="min-h-screen pt-20">
      {/* Premium Hero Section */}
      <div className="relative overflow-hidden pt-24 pb-20 px-4">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-indigo-200/30 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-20 right-1/4 w-[500px] h-[500px] bg-purple-200/30 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="max-w-5xl mx-auto text-center space-y-8 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/60 backdrop-blur-md border border-white/40 rounded-full text-sm font-bold text-indigo-600 shadow-xl shadow-indigo-100/20 animate-float">
            <BookOpen className="w-4 h-4" />
            Empowering Global Research
          </div>
          
          <h1 className="text-6xl sm:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
            The Future of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] animate-gradient">
              Academic Discovery
            </span>
          </h1>
          
          <p className="mt-6 text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
            A next-generation platform for peer-reviewed manuscripts, vetted by world-class experts using AI-enhanced workflows.
          </p>

          {/* Premium Search Bar */}
          <div className="mt-12 max-w-2xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[32px] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-white rounded-[28px] shadow-2xl p-2 border border-slate-100 transition-all duration-300 group-focus-within:ring-4 group-focus-within:ring-indigo-100">
              <div className="pl-6 flex items-center pointer-events-none">
                <Search className="h-6 w-6 text-indigo-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-4 pr-6 py-4 bg-transparent text-slate-800 placeholder-slate-400 text-lg font-medium focus:outline-none"
                placeholder="Search by title, author, or field..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn-primary px-8 py-3 rounded-[20px] hidden sm:block">
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {search && (
          <p className="text-sm text-slate-500 mb-6 font-medium">
            Showing <span className="font-bold text-slate-700">{filteredPapers.length}</span> result{filteredPapers.length !== 1 ? 's' : ''} for "<span className="text-indigo-600">{search}</span>"
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-3"></div>
                <div className="h-3 bg-slate-100 rounded w-full mb-2"></div>
                <div className="h-3 bg-slate-100 rounded w-5/6 mb-2"></div>
                <div className="h-3 bg-slate-100 rounded w-4/6"></div>
              </div>
            ))
          ) : filteredPapers.length === 0 ? (
            <div className="col-span-3 text-center py-20 flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200">
                <FileText className="w-8 h-8 text-slate-300" />
              </div>
              <p className="font-bold text-slate-700 text-lg">No papers found</p>
              <p className="text-slate-500 text-sm max-w-xs">
                {search ? `No results match "${search}". Try a different keyword.` : 'No published papers available yet.'}
              </p>
            </div>
          ) : (
            filteredPapers.map((paper) => (
              <Link
                to={`/papers/${paper._id}`}
                key={paper._id}
                className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-indigo-300 transition-all duration-300 flex flex-col overflow-hidden transform hover:-translate-y-1"
              >
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3 gap-2">
                      <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full shrink-0">
                        Published
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mb-2 group-hover:text-indigo-700 transition-colors line-clamp-2 leading-tight">
                      {paper.title}
                    </h3>
                    <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed mb-4">
                      {paper.abstract}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-4 mt-auto">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-indigo-700">{paper.authorId?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{new Date(paper.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}</p>
                      </div>
                      <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 group-hover:gap-2.5 transition-all">
                        Read More <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>

                    {paper.keywords?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {paper.keywords.slice(0, 3).map((kw, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
