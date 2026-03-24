// Major Project/ frontend/src/components/TestGenerator.tsx
import React, { useState } from 'react';
import { FileSignature, ClipboardList, Download, Printer, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateTest } from '../services/api';
import { TestPaper } from '../types';

const TestGenerator = () => {
  const [marks, setMarks] = useState<15 | 25 | 40 | 80>(25);
  const [loading, setLoading] = useState(false);
  const [testPaper, setTestPaper] = useState<TestPaper | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateTest('mock-id', marks);
      setTestPaper(result);
    } catch (error) {
      console.error('Failed to generate test', error);
      // Mock data
      setTestPaper({
        id: 'test-123',
        title: 'Neural Networks & Deep Learning - Unit Test',
        marks: marks,
        generatedAt: new Date().toISOString(),
        questions: [
          { id: '1', text: 'Define Artificial Neural Networks and their biological inspiration.', type: 'Short', difficulty: 'Easy' },
          { id: '2', text: 'Compare and contrast supervised and unsupervised learning in the context of neural networks.', type: 'Short', difficulty: 'Moderate' },
          { id: '3', text: 'Explain the mathematical foundation of Backpropagation. Derive the weight update rule for a single hidden layer.', type: 'Long', difficulty: 'Hard' },
          { id: '4', text: 'Discuss the impact of different activation functions (ReLU, Sigmoid, Tanh) on gradient flow.', type: 'Long', difficulty: 'Moderate' },
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const markOptions: { value: 15 | 25 | 40 | 80; label: string; desc: string }[] = [
    { value: 15, label: '15 Marks', desc: 'Quick quiz / Class test' },
    { value: 25, label: '25 Marks', desc: 'Unit test / Monthly assessment' },
    { value: 40, label: '40 Marks', desc: 'Mid-term / Half-yearly' },
    { value: 80, label: '80 Marks', desc: 'Final / Semester exam' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Test Generator</h1>
        <p className="text-slate-500 mt-1">Generate a full question paper in standard exam format.</p>
      </header>

      <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-emerald-500" />
          Select Test Weightage
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {markOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setMarks(option.value)}
              className={`text-left p-6 rounded-2xl border-2 transition-all duration-200 ${
                marks === option.value 
                  ? 'border-emerald-500 bg-emerald-50 shadow-lg shadow-emerald-500/10' 
                  : 'border-slate-100 hover:border-slate-200 bg-white'
              }`}
            >
              <h3 className="font-bold text-slate-900 text-lg">{option.label}</h3>
              <p className="text-xs text-slate-500 mt-1">{option.desc}</p>
            </button>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Generate Question Paper'}
          </button>
        </div>
      </section>

      <AnimatePresence>
        {testPaper && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden"
          >
            {/* Exam Header */}
            <div className="p-12 border-b-2 border-slate-100 text-center space-y-4">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-widest">{testPaper.title}</h2>
              <div className="flex justify-center gap-8 text-sm font-bold text-slate-500 uppercase tracking-wider">
                <span>Time: {testPaper.marks === 80 ? '3 Hours' : testPaper.marks === 40 ? '1.5 Hours' : '45 Mins'}</span>
                <span>Max Marks: {testPaper.marks}</span>
              </div>
            </div>

            {/* Exam Body */}
            <div className="p-12 space-y-12">
              <div className="space-y-8">
                {testPaper.questions.map((q, i) => (
                  <div key={q.id} className="flex gap-6 group">
                    <span className="font-bold text-slate-400 group-hover:text-emerald-500 transition-colors">Q{i + 1}.</span>
                    <div className="flex-1">
                      <p className="text-lg text-slate-800 leading-relaxed mb-4">{q.text}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                          Section {q.type === 'Long' ? 'C' : q.type === 'Short' ? 'B' : 'A'} | {q.difficulty}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          [{q.type === 'Long' ? '10' : q.type === 'Short' ? '5' : '2'} Marks]
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Exam Footer */}
            <div className="bg-slate-50 p-8 border-t border-slate-100 flex justify-between items-center">
              <p className="text-xs text-slate-400 font-medium italic">Generated by SmartText AI on {new Date(testPaper.generatedAt).toLocaleDateString()}</p>
              <div className="flex gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-bold hover:bg-emerald-600 transition-colors">
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestGenerator;
