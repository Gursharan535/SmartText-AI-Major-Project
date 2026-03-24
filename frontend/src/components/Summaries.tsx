import React, { useState, useEffect } from 'react';
import { FileText, Lightbulb, List, BookOpen, Download, Loader2, Network, Image as ImageIcon, ChevronRight, Maximize2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { generateSummary, fetchUserChapters } from '../services/api';
import { Summary } from '../types';
import MindMap from './MindMap';

const Summaries = () => {
  const [chapters, setChapters] = useState<{id: string, title: string}[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Fetch user's uploaded chapters when the page loads
  useEffect(() => {
    const loadChapters = async () => {
      try {
        const data = await fetchUserChapters();
        setChapters(data);
        if (data.length > 0) {
          setSelectedChapterId(data[0].id); // Auto-select the first chapter
        }
      } catch (err) {
        console.error('Failed to load chapters', err);
        setError('Failed to load your chapters. Please try refreshing.');
      }
    };
    loadChapters();
  }, []);

  // 2. Generate summary for the selected chapter
  const handleGenerate = async () => {
    if (!selectedChapterId) return;
    
    setLoading(true);
    setError(null);
    setSummary(null); // Clear previous summary

    try {
      // Sends the REAL chapter ID to the backend
      const result = await generateSummary(selectedChapterId);
      setSummary(result);
    } catch (error: any) {
      console.error('Failed to generate summary', error);
      setError(error.response?.data?.detail || 'Failed to generate summary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Summaries & Notes</h1>
          <p className="text-slate-500 mt-1">Structured study material generated from your chapters.</p>
        </div>
        {summary && (
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all">
              <Download className="w-5 h-5" />
              Export PDF
            </button>
          </div>
        )}
      </header>

      {/* Chapter Selection Bar */}
      <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
            Select a Chapter
          </label>
          <select 
            value={selectedChapterId}
            onChange={(e) => setSelectedChapterId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500/20 outline-none font-medium"
          >
            <option value="" disabled>Select a chapter...</option>
            {chapters.map(chap => (
              <option key={chap.id} value={chap.id}>{chap.title}</option>
            ))}
          </select>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={!selectedChapterId || loading}
          className="w-full md:w-auto px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
          Generate Summary
        </button>
      </section>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-700">
          <AlertCircle className="w-5 h-5" />
          <p className="font-semibold text-sm">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="h-[40vh] flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
          <p className="text-slate-500 font-medium">Analyzing chapter and generating study material...</p>
        </div>
      )}

      {/* Empty State (Before Generation) */}
      {!loading && !summary && !error && (
        <div className="h-[40vh] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4">
            <BookOpen className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-500 font-medium">Select a chapter and click Generate to view your summary.</p>
        </div>
      )}

      {/* Generated Summary Content */}
      {summary && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Summary */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 space-y-8"
          >
            <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="text-emerald-600 w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Chapter Summary</h2>
              </div>
              <p className="text-slate-700 leading-relaxed text-lg">
                {summary.summary}
              </p>
            </section>

            <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <List className="text-purple-600 w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Key Notes</h2>
              </div>
              <ul className="space-y-4">
                {summary.keyNotes.map((note, i) => (
                  <li key={i} className="flex gap-4 items-start group">
                    <div className="mt-1.5 w-2 h-2 rounded-full bg-emerald-500 shrink-0 group-hover:scale-125 transition-transform" />
                    <span className="text-slate-700">{note}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Mind Map Section */}
            {summary.mindMapData && (
              <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Network className="text-blue-600 w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">Concept Mind Map</h2>
                  </div>
                </div>
                <MindMap data={summary.mindMapData} />
              </section>
            )}

            {/* Diagrams Section */}
            {summary.diagramNotes && summary.diagramNotes.length > 0 && (
              <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <ImageIcon className="text-amber-600 w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Visual Diagrams & Notes</h2>
                </div>
                
                <div className="space-y-8">
                  {summary.diagramNotes.map((diagram, i) => (
                    <div key={i} className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-800">{diagram.title}</h3>
                      {diagram.imageUrl && (
                        <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-inner bg-slate-50">
                          <img 
                            src={diagram.imageUrl} 
                            alt={diagram.title} 
                            className="w-full h-auto object-cover max-h-[400px]"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                      <p className="text-slate-600 leading-relaxed italic border-l-4 border-slate-200 pl-4 py-1">
                        {diagram.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </motion.div>

          {/* Sidebar Concepts */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <section className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                  <Lightbulb className="text-white w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold">Important Concepts</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {summary.importantConcepts.map((concept, i) => (
                  <span 
                    key={i} 
                    className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-full text-sm font-medium hover:bg-emerald-500 hover:border-emerald-400 transition-all cursor-default"
                  >
                    {concept}
                  </span>
                ))}
              </div>
              
              <div className="mt-12 p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">Pro Tip</p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Focus on these concepts for the upcoming mid-term exams. They are the core pillars of this chapter.
                </p>
              </div>
            </section>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Summaries;