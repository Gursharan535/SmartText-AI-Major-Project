// Major Project/ frontend/src/components/Questions.tsx
import React, { useState } from 'react';
import { HelpCircle, Layers, ChevronRight, Loader2, CheckCircle2, MessageSquare, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateQuestions } from '../services/api';
import { Question, Difficulty } from '../types';

const Questions = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateQuestions('mock-id', difficulty);
      setQuestions(result);
    } catch (error) {
      console.error('Failed to generate questions', error);
      // Mock data
      setQuestions([
        { id: '1', text: 'What is the primary function of a neuron?', type: 'MCQ', difficulty, options: ['Signal Transmission', 'Blood Flow', 'Muscle Contraction', 'Digestion'], correctAnswer: 'Signal Transmission' },
        { id: '2', text: 'Explain the concept of backpropagation in neural networks.', type: 'Short', difficulty },
        { id: '3', text: 'Discuss the ethical implications of artificial intelligence in modern healthcare.', type: 'Long', difficulty },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const difficultyLevels: { label: Difficulty; color: string; desc: string }[] = [
    { label: 'Easy', color: 'bg-emerald-500', desc: 'Basic concepts and definitions' },
    { label: 'Moderate', color: 'bg-amber-500', desc: 'Application and analysis' },
    { label: 'Hard', color: 'bg-rose-500', desc: 'Complex problem solving' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Question Generator</h1>
        <p className="text-slate-500 mt-1">Generate custom questions based on your chapter content.</p>
      </header>

      {/* Difficulty Selector */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-500" />
          Select Difficulty Level
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {difficultyLevels.map((level) => (
            <button
              key={level.label}
              onClick={() => setDifficulty(level.label)}
              className={`text-left p-6 rounded-2xl border-2 transition-all duration-200 ${
                difficulty === level.label 
                  ? 'border-emerald-500 bg-emerald-50 shadow-lg shadow-emerald-500/10' 
                  : 'border-slate-100 hover:border-slate-200 bg-white'
              }`}
            >
              <div className={`w-10 h-10 ${level.color} rounded-xl mb-4 flex items-center justify-center`}>
                <HelpCircle className="text-white w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900">{level.label}</h3>
              <p className="text-xs text-slate-500 mt-1">{level.desc}</p>
            </button>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Generate Questions'}
          </button>
        </div>
      </section>

      {/* Questions Display */}
      <AnimatePresence mode="wait">
        {questions.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* MCQs */}
            <section className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 px-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Multiple Choice Questions
              </h3>
              <div className="grid gap-4">
                {questions.filter(q => q.type === 'MCQ').map((q, i) => (
                  <div key={q.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="font-bold text-slate-900 mb-4">Q{i + 1}. {q.text}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.options?.map((opt, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-700">
                          <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span> {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Short Answers */}
            <section className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 px-2">
                <MessageSquare className="w-5 h-5 text-amber-500" />
                Short Answer Questions
              </h3>
              <div className="grid gap-4">
                {questions.filter(q => q.type === 'Short').map((q, i) => (
                  <div key={q.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="font-bold text-slate-900">Q{i + 1}. {q.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Long Answers */}
            <section className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 px-2">
                <FileText className="w-5 h-5 text-rose-500" />
                Long Answer Questions
              </h3>
              <div className="grid gap-4">
                {questions.filter(q => q.type === 'Long').map((q, i) => (
                  <div key={q.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="font-bold text-slate-900">Q{i + 1}. {q.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Questions;
