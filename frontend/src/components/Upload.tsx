// Major Project/ frontend/src/components/Upload.tsx
import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Upload as UploadIcon, File, X, CheckCircle2, Loader2, FileText, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { uploadChapter } from '../services/api';
import { Chapter } from '../types';

const Upload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'completed'>('idle');
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File) => {
    const isPdf = file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');
    const isUnderLimit = file.size <= 10 * 1024 * 1024; // 10MB

    if (!isPdf && !isImage) {
      setError('Please upload a PDF or an image file.');
      return false;
    }
    if (!isUnderLimit) {
      setError('File size must be under 10MB.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
    }
  };

  const copyToClipboard = () => {
    if (extractedText) {
      navigator.clipboard.writeText(extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const startProcessing = async () => {
    if (!file) return;

    setStatus('uploading');
    setProgress(25);

    try {
      // Simulate steps for UI
      setTimeout(() => {
        setStatus('processing');
        setProgress(60);
      }, 1500);

      const result = await uploadChapter(file);
      
      setTimeout(() => {
        setProgress(100);
        setStatus('completed');
        setExtractedText(result.extractedText);
      }, 3000);
    } catch (error) {
      console.error('Upload failed', error);
      setStatus('idle');
      alert('Failed to process file. Please try again.');
    }
  };

  const steps = [
    { id: 1, label: 'Uploading file', active: status === 'uploading' || status === 'processing' || status === 'completed' },
    { id: 2, label: 'Extracting text (OCR)', active: status === 'processing' || status === 'completed' },
    { id: 3, label: 'Cleaning text (NLP)', active: status === 'processing' && progress > 75 || status === 'completed' },
    { id: 4, label: 'Preparing chapter', active: status === 'completed' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Upload Chapter</h1>
        <p className="text-slate-500 mt-1">Upload a PDF or Image to extract text and generate study material.</p>
      </header>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        {status === 'idle' ? (
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200 ${
              isDragging ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input 
              type="file" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              onChange={handleFileSelect}
              accept=".pdf,image/*"
            />
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <UploadIcon className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {file ? file.name : 'Click or drag file to upload'}
              </h3>
              <p className="text-slate-500 text-sm mt-2">
                Supported formats: PDF, PNG, JPG (Max 10MB)
              </p>
              {error && (
                <p className="text-rose-500 text-xs font-bold mt-4 bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
                  {error}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <File className="text-emerald-600 w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{file?.name}</p>
                  <p className="text-xs text-slate-500">{(file!.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              {status !== 'completed' && (
                <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
              )}
            </div>

            <div className="space-y-4">
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-emerald-500"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {steps.map((step) => (
                  <div key={step.id} className="flex items-center gap-2">
                    {step.active ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-slate-200" />
                    )}
                    <span className={`text-xs font-medium ${step.active ? 'text-slate-900' : 'text-slate-400'}`}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-end gap-4">
          {file && status === 'idle' && (
            <button 
              onClick={() => setFile(null)}
              className="px-6 py-2.5 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
          )}
          <button 
            disabled={!file || status !== 'idle'}
            onClick={startProcessing}
            className={`px-8 py-2.5 rounded-xl font-bold transition-all ${
              !file || status !== 'idle'
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/20'
            }`}
          >
            {status === 'idle' ? 'Start Processing' : status === 'completed' ? 'Processed' : 'Processing...'}
          </button>
          
          {status === 'completed' && (
            <Link 
              to="/summaries"
              className="px-8 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 flex items-center gap-2"
            >
              View Summary
            </Link>
          )}
        </div>
      </div>

      <AnimatePresence>
        {status === 'completed' && extractedText && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-500" />
                Extracted Text Preview
              </h2>
              <button 
                onClick={copyToClipboard}
                className="text-sm text-emerald-600 font-semibold hover:underline flex items-center gap-1.5"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Text
                  </>
                )}
              </button>
            </div>
            <div className="bg-slate-50 rounded-2xl p-6 text-slate-700 text-sm leading-relaxed max-h-96 overflow-y-auto border border-slate-100">
              {extractedText}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Upload;
