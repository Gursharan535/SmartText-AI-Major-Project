// Major Project/ frontend/src/App.tsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Upload from './components/Upload';
import Summaries from './components/Summaries';
import Questions from './components/Questions';
import MCQPractice from './components/MCQPractice';
import TestGenerator from './components/TestGenerator';
import Login from './components/Login';
import Signup from './components/Signup';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const authLocal = localStorage.getItem('isAuthenticated');
    const authSession = sessionStorage.getItem('isAuthenticated');
    setIsAuthenticated(authLocal === 'true' || authSession === 'true');
  }, []);

  if (isAuthenticated === null) return null;

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        <Route path="/signup" element={!isAuthenticated ? <Signup /> : <Navigate to="/" />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
                <Sidebar />
                
                <div className="flex-1 flex flex-col min-w-0">
                  <Navbar />
                  
                  <main className="flex-1 p-8 overflow-y-auto">
                    <div className="max-w-7xl mx-auto">
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/upload" element={<Upload />} />
                        <Route path="/summaries" element={<Summaries />} />
                        <Route path="/questions" element={<Questions />} />
                        <Route path="/mcq-practice" element={<MCQPractice />} />
                        <Route path="/test-generator" element={<TestGenerator />} />
                        <Route path="*" element={<Navigate to="/" />} />
                      </Routes>
                    </div>
                  </main>
                  
                  <footer className="py-6 px-8 border-t border-slate-200 bg-white text-center">
                    <p className="text-sm text-slate-500">
                      &copy; {new Date().getFullYear()} SmartText AI. Built for smarter learning.
                    </p>
                  </footer>
                </div>
              </div>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
