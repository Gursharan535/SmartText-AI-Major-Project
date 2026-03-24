// Major Project/ frontend/src/components/MCQPractice.tsx
import React, { useState } from 'react';
import { CheckSquare, Trophy, AlertCircle, CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { submitMCQAnswers } from '../services/api';
import { MCQ, EvaluationResult } from '../types';

const MCQPractice = () => {
  const [currentStep, setCurrentStep] = useState<'start' | 'quiz' | 'result'>('start');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Mock MCQs
  const mcqs: MCQ[] = [
    { 
      id: '1', 
      text: 'Which part of the neuron receives signals from other neurons?', 
      type: 'MCQ', 
      difficulty: 'Easy', 
      options: ['Axon', 'Dendrite', 'Soma', 'Myelin Sheath'], 
      correctAnswer: 'Dendrite',
      explanation: 'Dendrites are the branch-like structures of neurons that extend from the cell body (soma) and receive signals from other neurons.'
    },
    { 
      id: '2', 
      text: 'What is the gap between two neurons called?', 
      type: 'MCQ', 
      difficulty: 'Easy', 
      options: ['Synapse', 'Bridge', 'Node', 'Vesicle'], 
      correctAnswer: 'Synapse',
      explanation: 'A synapse is a small gap at the end of a neuron that allows a signal to pass from one neuron to the next.'
    },
    { 
      id: '3', 
      text: 'Which neurotransmitter is primarily involved in muscle contraction?', 
      type: 'MCQ', 
      difficulty: 'Moderate', 
      options: ['Dopamine', 'Serotonin', 'Acetylcholine', 'GABA'], 
      correctAnswer: 'Acetylcholine',
      explanation: 'Acetylcholine is the main neurotransmitter at the neuromuscular junction, responsible for muscle activation.'
    }
  ];

  const handleSelect = (option: string) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [mcqs[currentIndex].id]: option
    });
  };

  const handleNext = () => {
    if (currentIndex < mcqs.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Mock result calculation
      const details = mcqs.map(q => ({
        questionId: q.id,
        isCorrect: selectedAnswers[q.id] === q.correctAnswer,
        userAnswer: selectedAnswers[q.id] || 'Not answered',
        correctAnswer: q.correctAnswer,
        explanation: q.explanation
      }));
      
      const correctCount = details.filter(d => d.isCorrect).length;
      
      setEvaluation({
        score: Math.round((correctCount / mcqs.length) * 100),
        total: mcqs.length,
        correctAnswers: correctCount,
        incorrectAnswers: mcqs.length - correctCount,
        details
      });
      
      setCurrentStep('result');
    } catch (error) {
      console.error('Evaluation failed', error);
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setCurrentStep('start');
    setCurrentIndex(0);
    setSelectedAnswers({});
    setEvaluation(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <AnimatePresence mode="wait">
        {currentStep === 'start' && (
          <motion.div 
            key="start"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm"
          >
            <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <CheckSquare className="text-emerald-600 w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-4">MCQ Practice Session</h1>
            <p className="text-slate-500 max-w-md mx-auto mb-10">
              Test your understanding of the chapter with these generated MCQs. You'll get instant feedback and explanations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Questions</p>
                <p className="text-lg font-bold text-slate-900">{mcqs.length}</p>
              </div>
              <div className="px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Time Limit</p>
                <p className="text-lg font-bold text-slate-900">None</p>
              </div>
            </div>
            <button 
              onClick={() => setCurrentStep('quiz')}
              className="mt-12 px-12 py-4 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 shadow-xl shadow-emerald-500/20 transition-all"
            >
              Start Practice
            </button>
          </motion.div>
        )}

        {currentStep === 'quiz' && (
          <motion.div 
            key="quiz"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <span className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                Question {currentIndex + 1} of {mcqs.length}
              </span>
              <div className="flex gap-1">
                {mcqs.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 w-8 rounded-full transition-all ${
                      i === currentIndex ? 'bg-emerald-500' : i < currentIndex ? 'bg-emerald-200' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-8">
                {mcqs[currentIndex].text}
              </h2>
              <div className="grid gap-4">
                {mcqs[currentIndex].options.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleSelect(option)}
                    className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all text-left ${
                      selectedAnswers[mcqs[currentIndex].id] === option
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-100 hover:border-slate-200 bg-white'
                    }`}
                  >
                    <span className="font-medium text-slate-700">{option}</span>
                    {selectedAnswers[mcqs[currentIndex].id] === option && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                disabled={!selectedAnswers[mcqs[currentIndex].id]}
                onClick={handleNext}
                className="flex items-center gap-2 px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
              >
                {currentIndex === mcqs.length - 1 ? 'Finish & Evaluate' : 'Next Question'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}

        {currentStep === 'result' && evaluation && (
          <motion.div 
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="text-emerald-600 w-12 h-12" />
              </div>
              <h2 className="text-4xl font-black text-slate-900 mb-2">{evaluation.score}%</h2>
              <p className="text-slate-500 font-medium mb-10">Great job! You've completed the practice session.</p>
              
              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="text-xs text-emerald-600 font-bold uppercase mb-1">Correct</p>
                  <p className="text-xl font-bold text-emerald-700">{evaluation.correctAnswers}</p>
                </div>
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                  <p className="text-xs text-rose-600 font-bold uppercase mb-1">Wrong</p>
                  <p className="text-xl font-bold text-rose-700">{evaluation.incorrectAnswers}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-bold uppercase mb-1">Total</p>
                  <p className="text-xl font-bold text-slate-700">{evaluation.total}</p>
                </div>
              </div>

              <button 
                onClick={resetQuiz}
                className="mt-12 flex items-center gap-2 mx-auto px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Try Again
              </button>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold text-slate-900 px-2">Detailed Review</h3>
              {evaluation.details.map((detail, i) => (
                <div key={i} className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                  <div className="flex items-start justify-between mb-4">
                    <p className="font-bold text-slate-900 pr-8">
                      {mcqs.find(m => m.id === detail.questionId)?.text}
                    </p>
                    {detail.isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className={`p-4 rounded-2xl border ${detail.isCorrect ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                      <p className="text-xs font-bold uppercase mb-1 opacity-60">Your Answer</p>
                      <p className={`font-bold ${detail.isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>{detail.userAnswer}</p>
                    </div>
                    {!detail.isCorrect && (
                      <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <p className="text-xs text-emerald-600 font-bold uppercase mb-1">Correct Answer</p>
                        <p className="font-bold text-emerald-700">{detail.correctAnswer}</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-slate-400" />
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Explanation</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{detail.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MCQPractice;
