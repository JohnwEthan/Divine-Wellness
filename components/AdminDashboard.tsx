import React, { useEffect, useState } from 'react';
import { getDashboardStats, getDoctorMetrics, getAllFeedback } from '../services/storageService';
import { DashboardStats, DoctorMetric, FeedbackData } from '../types';
import { 
  Users, 
  Star, 
  TrendingUp, 
  AlertTriangle, 
  ArrowLeft,
  Download,
  Activity,
  Calendar,
  Image as ImageIcon,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface AdminDashboardProps {
  onBack: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBack }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [doctors, setDoctors] = useState<DoctorMetric[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackData[]>([]);
  const [tab, setTab] = useState<'overview' | 'recovery'>('overview');

  useEffect(() => {
    setStats(getDashboardStats());
    setDoctors(getDoctorMetrics());
    setFeedbacks(getAllFeedback());
  }, []);

  const downloadCSV = () => {
    const headers = ["Date", "Rating", "Category", "Doctor", "Reason", "Comment", "Sentiment", "Recovery Status"];
    const rows = feedbacks.map(f => [
      new Date(f.timestamp).toLocaleDateString(),
      f.rating || "Recovery Check",
      f.category || "General",
      f.doctorName || "N/A",
      f.visitReason || "N/A",
      `"${f.comment.replace(/"/g, '""')}"`, // Escape quotes
      f.sentiment,
      f.aiVisualAnalysis?.status || "N/A"
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `divine_wellness_data_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!stats) return <div className="p-8 text-center text-slate-500 font-medium animate-pulse">Loading Command Center...</div>;

  return (
    <div className="min-h-screen bg-slate-100 w-full animate-fade-in font-sans">
      {/* Admin Header */}
      <div className="bg-slate-900 text-white p-6 sticky top-0 z-10 shadow-xl">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
             <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
               <ArrowLeft size={20} />
             </button>
             <div>
               <h1 className="text-xl font-bold tracking-tight">Divine Wellness OS</h1>
               <div className="flex items-center gap-2 mt-1">
                 <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                 <p className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Live System Active</p>
               </div>
             </div>
          </div>
          <div className="flex gap-3">
             <div className="flex bg-slate-800 rounded-lg p-1">
                <button 
                  onClick={() => setTab('overview')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${tab === 'overview' ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Overview
                </button>
                <button 
                  onClick={() => setTab('recovery')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${tab === 'recovery' ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Recoveries <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full">{stats.activeRecoveries}</span>
                </button>
             </div>
             <button 
                onClick={downloadCSV}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-teal-900/20"
              >
                <Download size={16} /> Export
              </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <Star size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Avg Rating</span>
            </div>
            <p className="text-4xl font-bold text-slate-800">{stats.avgRating}</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <Activity size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">NPS Score</span>
            </div>
            <p className={`text-4xl font-bold ${stats.npsScore > 50 ? 'text-green-600' : 'text-orange-500'}`}>
              {stats.npsScore}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
             <div className="flex items-center gap-2 text-slate-400 mb-2">
              <ImageIcon size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Visual Scans</span>
            </div>
            <p className="text-4xl font-bold text-indigo-600">{stats.activeRecoveries}</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
             {stats.urgentAttention > 0 && <div className="absolute top-0 right-0 w-16 h-16 bg-red-50 rounded-bl-full -mr-8 -mt-8"></div>}
             <div className="flex items-center gap-2 text-slate-400 mb-2 relative z-10">
              <AlertTriangle size={16} className={stats.urgentAttention > 0 ? "text-red-500" : ""} />
              <span className="text-xs font-bold uppercase tracking-wider">Urgent</span>
            </div>
            <p className={`text-4xl font-bold relative z-10 ${stats.urgentAttention > 0 ? "text-red-500" : "text-slate-800"}`}>{stats.urgentAttention}</p>
          </div>
        </div>

        {tab === 'overview' ? (
          <>
            {/* Doctor Performance */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Doctor Leaderboard</h2>
              </div>
              <div className="p-4">
                <div className="space-y-4">
                  {doctors.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between group p-2 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-md ${idx === 0 ? 'bg-yellow-500' : 'bg-slate-400'}`}>
                          {doc.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{doc.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{doc.reviewCount} total reviews</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <span className="font-bold text-slate-800 text-lg">{doc.avgRating}</span>
                          <Star size={14} className="fill-yellow-400 text-yellow-400" />
                        </div>
                        <div className="w-32 h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                          <div 
                            className={`h-full ${doc.sentimentScore > 80 ? 'bg-green-500' : 'bg-yellow-500'}`}
                            style={{ width: `${doc.sentimentScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Feedback Feed */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50">
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Live Feedback Feed</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {feedbacks.filter(f => !f.imageUrl).slice(0, 5).map((fb) => (
                  <div key={fb.id} className="p-5 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                          fb.sentiment === 'Negative' ? 'bg-red-100 text-red-700' : 
                          fb.sentiment === 'Positive' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {fb.sentiment}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">{new Date(fb.timestamp).toLocaleDateString()}</span>
                      </div>
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={12} className={i < fb.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-200"} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 mb-3 leading-relaxed">"{fb.comment}"</p>
                    <div className="flex gap-4 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                        <Users size={12} /> {fb.doctorName || "Unknown"}
                      </span>
                      <span className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                        <Calendar size={12} /> {fb.visitReason}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* RECOVERY GALLERY TAB */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {feedbacks.filter(f => f.imageUrl).map((fb) => (
               <div key={fb.id} className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden group">
                 <div className="relative h-48 bg-slate-900 overflow-hidden">
                    <img src={fb.imageUrl} alt="Recovery" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold shadow-sm">
                      {new Date(fb.timestamp).toLocaleDateString()}
                    </div>
                    {fb.aiVisualAnalysis?.status === 'Concern' && (
                      <div className="absolute bottom-3 left-3 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold shadow-lg flex items-center gap-1">
                        <AlertTriangle size={12} /> Requires Attention
                      </div>
                    )}
                 </div>
                 <div className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">{fb.doctorName || "Patient"}</h3>
                        <p className="text-xs text-slate-500">{fb.visitReason}</p>
                      </div>
                      {fb.aiVisualAnalysis?.status === 'Normal' ? 
                        <CheckCircle size={20} className="text-green-500" /> : 
                        <XCircle size={20} className="text-red-500" />
                      }
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-2 border border-slate-100">
                       <p><span className="font-semibold text-slate-700">Obs:</span> {fb.aiVisualAnalysis?.observation}</p>
                       <p><span className="font-semibold text-slate-700">Rec:</span> {fb.aiVisualAnalysis?.advice}</p>
                    </div>
                    <div className="mt-3 flex gap-2">
                       <button className="flex-1 bg-slate-800 text-white text-xs font-medium py-2 rounded hover:bg-slate-700 transition-colors">
                         Contact Patient
                       </button>
                       <button className="px-3 border border-slate-200 rounded hover:bg-slate-50">
                         <Download size={14} className="text-slate-600" />
                       </button>
                    </div>
                 </div>
               </div>
             ))}
             {feedbacks.filter(f => f.imageUrl).length === 0 && (
               <div className="col-span-full py-12 text-center text-slate-400">
                 <ImageIcon size={48} className="mx-auto mb-4 opacity-20" />
                 <p>No recovery photos submitted yet.</p>
               </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};