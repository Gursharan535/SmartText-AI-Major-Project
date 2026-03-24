import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Upload, FileText, HelpCircle, CheckSquare, 
  FileSignature, ArrowRight, Clock, BookOpen, Star, Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { fetchDashboardData } from '../services/api'; // Import our new API call

const Dashboard = () => {
  const [userName, setUserName] = useState('Student');
  const [loading, setLoading] = useState(true);
  
  // State to hold the real data from the database
  const [dashboardData, setDashboardData] = useState({
    stats: {
      chaptersUploaded: 0,
      summariesGenerated: 0,
      questionsPracticed: 0,
      averageScore: '0%'
    },
    recentActivity: [] as any[]
  });

  useEffect(() => {
    // 1. Get User Name from LocalStorage
    const userJson = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        setUserName(user.name.split(' ')[0]); 
      } catch (e) {
        console.error('Failed to parse user data', e);
      }
    }

    // 2. Fetch real data from FastAPI backend
    const loadData = async () => {
      try {
        const data = await fetchDashboardData();
        setDashboardData(data);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Map the backend data to your UI icons and colors
  const stats = [
    { label: 'Chapters Uploaded', value: dashboardData.stats.chaptersUploaded, icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Summaries Generated', value: dashboardData.stats.summariesGenerated, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Questions Practiced', value: dashboardData.stats.questionsPracticed, icon: HelpCircle, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: 'Average Score', value: dashboardData.stats.averageScore, icon: Star, color: 'text-rose-600', bg: 'bg-rose-100' },
  ];

  const quickActions = [
    { title: 'Upload Chapter', desc: 'Extract text from PDF or Images', icon: Upload, path: '/upload', color: 'bg-emerald-500' },
    { title: 'Generate Summaries', desc: 'Get structured notes instantly', icon: FileText, path: '/summaries', color: 'bg-purple-500' },
    { title: 'Practice MCQs', desc: 'Test your knowledge', icon: CheckSquare, path: '/mcq-practice', color: 'bg-amber-500' },
    { title: 'Generate Test', desc: 'Create full exam papers', icon: FileSignature, path: '/test-generator', color: 'bg-rose-500' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        <p className="text-slate-500 mt-4">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {userName}!</h1>
        <p className="text-slate-500 mt-1">Ready to master your chapters today?</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className={`${stat.bg} p-3 rounded-xl`}>
                <stat.icon className={`${stat.color} w-6 h-6`} />
              </div>
              <span className="text-2xl font-bold text-slate-900">{stat.value}</span>
            </div>
            <p className="text-slate-500 text-sm font-medium mt-4">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions (Unchanged) */}
      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, i) => (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.1 }} key={action.title}>
              <Link to={action.path} className="group block bg-white p-6 rounded-3xl border border-slate-200 hover:border-emerald-500/50 hover:shadow-xl transition-all h-full">
                <div className={`${action.color} w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <action.icon className="text-white w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{action.title}</h3>
                <p className="text-slate-500 text-sm mb-6">{action.desc}</p>
                <div className="flex items-center text-emerald-600 font-semibold text-sm group-hover:translate-x-2 transition-transform">
                  Get Started <ArrowRight className="ml-2 w-4 h-4" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Dynamic Recent Activity */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Recent Activity</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {dashboardData.recentActivity.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No recent activity found. Upload a chapter to get started!
            </div>
          ) : (
            dashboardData.recentActivity.map((item, i) => (
              <div key={i} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span className="text-xs">{item.time}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;