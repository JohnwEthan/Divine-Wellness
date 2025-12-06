
import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { StarRating } from './components/StarRating';
import { AdminDashboard } from './components/AdminDashboard'; 
import { RecoveryGauge } from './components/RecoveryGauge';
import { analyzeFeedback, generateHealthTip, getFollowUpRecommendation, analyzeMedicalImage } from './services/geminiService';
import { saveFeedback, getAllFeedback } from './services/storageService'; 
import { Step, FeedbackData, FollowUpRecommendation, VisualAnalysisResult, RecoveryLog, DailyTask } from './types';
import { 
  MessageCircle, ExternalLink, ThumbsUp, MapPin, Calendar as CalendarIcon, User, FileText,
  Mic, MicOff, HeartPulse, Share2, Lock, Camera, ArrowRight, ShieldCheck, Clock,
  Activity, ScanLine, Sparkles, Trophy, Zap, Smile, Play, Pause, Heart, Brain,
  ChevronRight, CalendarCheck, Phone, Crown, Star, CheckCircle, AlertTriangle
} from 'lucide-react';

const CLINIC_WHATSAPP_NUMBER = "919999999999"; 
const GOOGLE_REVIEW_LINK = "https://www.google.com/search?q=divine+wellness+ENT+kammanhalli&lrd=0x3bae17249673f605:0x71df6142aeee5d65,3,,,,";
const ADMIN_PIN = "1234";

const getBookingLink = () => `https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=Urgent: I need to speak with Dr. Rao regarding my recovery status.`;

const SCAN_STEPS = [
  "Nurse AI: Checking visual norms...",
  "Nurse AI: Verifying daily compliance...",
  "Nurse AI: Assessing safety zones...",
  "Nurse AI: Preparing Triage Report..."
];

export default function App() {
  // App State
  const [step, setStep] = useState<Step>('onboarding'); 
  const [currentUser, setCurrentUser] = useState<FeedbackData | null>(null);
  
  // User Data
  const [patientName, setPatientName] = useState('');
  
  // Analysis State
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStepIndex, setScanStepIndex] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [visualAnalysis, setVisualAnalysis] = useState<VisualAnalysisResult | null>(null);

  // Feedback State
  const [rating, setRating] = useState<number>(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [smartQuestion, setSmartQuestion] = useState('');
  
  // UI State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(600);

  // Load User on Mount
  useEffect(() => {
    const users = getAllFeedback();
    if (users.length > 0 && users[0].patientName) {
       setCurrentUser(users[0]);
       setPatientName(users[0].patientName || '');
       setStep('dashboard');
    }
  }, []);

  // Timer for Urgency
  useEffect(() => {
    if (visualAnalysis?.triageStatus === 'Red' && step === 'healing-result') {
        const timer = setInterval(() => setTimeLeft((p) => (p > 0 ? p - 1 : 0)), 1000);
        return () => clearInterval(timer);
    }
  }, [step, visualAnalysis]);

  const handleStart = () => {
    if (patientName.trim()) {
      const newUser: FeedbackData = {
          id: Date.now().toString(),
          patientName,
          subscriptionTier: 'Standard',
          recoveryStartDate: new Date().toISOString(),
          currentDay: 1,
          dailyTasks: [
              { id: '1', label: 'Take prescribed antibiotics', completed: false },
              { id: '2', label: 'Apply ointment (2x)', completed: false },
              { id: '3', label: 'Rest for 8 hours', completed: false },
          ],
          timeline: Array.from({length: 14}, (_, i) => ({
              day: i + 1,
              date: new Date(Date.now() + i * 86400000).toISOString(),
              status: i === 0 ? 'Pending' : 'Skipped'
          })),
          rating: 0,
          comment: "",
          timestamp: new Date().toISOString()
      };
      setCurrentUser(newUser);
      saveFeedback(newUser);
      setStep('dashboard');
    }
  };

  const toggleTask = (id: string) => {
      if (!currentUser) return;
      const updatedTasks = currentUser.dailyTasks?.map(t => 
          t.id === id ? { ...t, completed: !t.completed } : t
      );
      const updatedUser = { ...currentUser, dailyTasks: updatedTasks };
      setCurrentUser(updatedUser);
      saveFeedback(updatedUser);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        setSelectedImage(base64String);
        setStep('healing-check');
        setAnalyzingImage(true);
        setScanProgress(0);

        // Fake Scan Animation
        const interval = setInterval(() => {
            setScanProgress(p => {
                if (p >= 95) return p;
                return p + 2;
            });
            setScanStepIndex(prev => (prev + 1) % SCAN_STEPS.length);
        }, 150);
        
        const base64Data = base64String.split(',')[1];
        try {
          const result = await analyzeMedicalImage(base64Data, patientName, currentUser?.currentDay || 1);
          clearInterval(interval);
          setScanProgress(100);
          
          setTimeout(() => {
            setVisualAnalysis(result);
            setStep('healing-result');
            setAnalyzingImage(false);
            
            if (currentUser) {
                const updatedTimeline = [...currentUser.timeline];
                const dayIndex = updatedTimeline.findIndex(t => t.day === currentUser.currentDay);
                if (dayIndex >= 0) {
                    updatedTimeline[dayIndex] = { 
                        ...updatedTimeline[dayIndex], 
                        status: 'Complete', 
                        triageStatus: result.triageStatus,
                        imageUrl: base64String
                    };
                }
                
                const updatedUser = {
                    ...currentUser,
                    aiVisualAnalysis: result,
                    timeline: updatedTimeline,
                };
                setCurrentUser(updatedUser);
                saveFeedback(updatedUser);
            }
          }, 800);
        } catch (e) {
          setAnalyzingImage(false);
          alert("Scan failed.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRating = (selectedRating: number) => {
    setRating(selectedRating);
    if (selectedRating >= 5) setSmartQuestion("If you were recommending Dr. Rao to your best friend, what is the ONE thing you'd say?");
    else if (selectedRating >= 3) setSmartQuestion("What is one thing we did well, and one thing we could do better?");
    else setSmartQuestion("What must we fix to keep you as a patient?");
    
    setTimeout(() => {
        setStep(selectedRating === 5 ? 'google-redirect' : 'feedback');
    }, 400);
  };

  const handleAdminLogin = () => {
    if (adminPinInput === ADMIN_PIN) {
      setStep('admin-dashboard');
      setShowAdminLogin(false);
      setAdminPinInput('');
    } else alert("Incorrect PIN");
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (step === 'admin-dashboard') return <AdminDashboard onBack={() => setStep('dashboard')} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans text-slate-800 relative">
      
      {/* Admin Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 bg-slate-900/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
           <div className="bg-white rounded-2xl p-6 w-full max-w-xs">
              <h3 className="font-bold text-center mb-4">Staff Login</h3>
              <input type="password" placeholder="PIN" className="w-full p-3 bg-slate-100 rounded-xl mb-4 text-center tracking-widest" value={adminPinInput} onChange={(e) => setAdminPinInput(e.target.value)} />
              <div className="flex gap-2">
                <button onClick={() => setShowAdminLogin(false)} className="flex-1 py-3 rounded-xl bg-slate-100">Cancel</button>
                <button onClick={handleAdminLogin} className="flex-1 py-3 rounded-xl bg-teal-600 text-white">Login</button>
              </div>
           </div>
        </div>
      )}

      <div className="max-w-md w-full bg-white rounded-[2rem] shadow-2xl overflow-hidden min-h-[600px] relative flex flex-col">
        
        {/* Header Area */}
        <div className="bg-slate-900 text-white p-6 pb-8 rounded-b-[2.5rem] shadow-lg relative z-10">
            <div className="flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-2 mb-1 opacity-80">
                        <ShieldCheck size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Recovery Companion</span>
                    </div>
                    <h1 className="text-2xl font-bold">Divine Wellness</h1>
                </div>
                {currentUser?.subscriptionTier === 'Premium' ? (
                    <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 shadow-lg">
                        <Crown size={10} fill="currentColor" /> Premium
                    </div>
                ) : (
                    <div className="bg-slate-700 text-slate-300 px-3 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1">
                        Standard
                    </div>
                )}
            </div>
            
            {/* Recovery Timeline Strip */}
            {step !== 'onboarding' && currentUser && (
                <div className="mt-6 flex justify-between items-center px-2 relative">
                    {/* Progress Line */}
                    <div className="absolute left-4 right-4 top-1/2 h-0.5 bg-slate-700 -z-0"></div>
                    {/* Days */}
                    {[1, 3, 7, 14].map((day) => {
                        const isPast = currentUser.currentDay >= day;
                        const isCurrent = currentUser.currentDay === day;
                        return (
                            <div key={day} className={`relative z-10 flex flex-col items-center gap-1 ${isPast ? 'opacity-100' : 'opacity-40'}`}>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${isCurrent ? 'bg-teal-500 border-teal-200 text-white scale-125 shadow-lg shadow-teal-500/50' : 'bg-slate-800 border-slate-600 text-slate-300'}`}>
                                    {isPast && !isCurrent ? <ShieldCheck size={12}/> : day}
                                </div>
                                <span className="text-[9px] font-medium text-slate-400">Day {day}</span>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 p-6 bg-slate-50 -mt-6 pt-10 relative z-0">
            
            {/* ONBOARDING */}
            {step === 'onboarding' && (
                <div className="text-center pt-8">
                    <div className="w-20 h-20 bg-white rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg text-teal-600">
                        <Activity size={40} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Welcome to Recovery</h2>
                    <p className="text-slate-500 text-sm mb-8 px-4">Your 24/7 Digital Nurse. Track your healing safely.</p>
                    <input 
                        type="text" 
                        placeholder="Enter Your First Name" 
                        className="w-full p-4 rounded-xl border-2 border-slate-200 mb-4 text-center text-lg focus:border-teal-500 outline-none bg-white"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                    />
                    <button 
                        onClick={handleStart}
                        disabled={!patientName}
                        className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-xl hover:scale-[1.02] transition-transform disabled:opacity-50"
                    >
                        Begin Journey
                    </button>
                </div>
            )}

            {/* DASHBOARD */}
            {step === 'dashboard' && currentUser && (
                <div className="space-y-4 animate-fade-in">
                    {/* New Daily Task Card logic handled in RecoveryGauge (now RecoveryStatus component concept) */}
                    <RecoveryGauge 
                        triageStatus="Green" // Default state for dash
                        phase={`Day ${currentUser.currentDay} Recovery`} 
                        tasks={currentUser.dailyTasks}
                        onTaskToggle={toggleTask}
                    />

                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-slate-700">Visual Check</h3>
                        </div>
                        <p className="text-sm text-slate-500 mb-4">
                            Let our AI check for any visual concerns.
                        </p>
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                        />
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-200 flex items-center justify-center gap-2"
                        >
                            <Camera size={20} /> Perform Safety Scan
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => alert("Premium Feature: Contact reception to unlock.")} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-left relative overflow-hidden group">
                            <div className="absolute inset-0 bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mb-2 relative z-10">
                                <MessageCircle size={18} />
                            </div>
                            <p className="font-bold text-slate-800 text-sm relative z-10">Chat with Doctor</p>
                            <p className="text-[10px] text-slate-400 relative z-10">Premium Only <Lock size={8} className="inline"/></p>
                        </button>
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-left">
                             <div className="w-8 h-8 bg-orange-50 text-orange-500 rounded-lg flex items-center justify-center mb-2">
                                <Zap size={18} />
                            </div>
                            <p className="font-bold text-slate-800 text-sm">Quick Tips</p>
                            <p className="text-[10px] text-slate-400">Daily guides</p>
                        </div>
                    </div>
                </div>
            )}

            {/* HEALING CHECK (SCAN) */}
            {step === 'healing-check' && (
                <div className="text-center pt-10">
                     <div className="relative w-48 h-48 mx-auto mb-8">
                        <div className="absolute inset-0 border-4 border-teal-500/30 rounded-full animate-[ping_2s_infinite]"></div>
                        <div className="absolute inset-0 border-4 border-t-teal-500 rounded-full animate-spin"></div>
                        <img src={selectedImage || ''} className="w-full h-full object-cover rounded-full border-4 border-white shadow-xl" />
                     </div>
                     <h3 className="text-xl font-bold text-slate-800 mb-2">Dr. Rao's AI Nurse</h3>
                     <p className="text-teal-600 font-mono text-sm mb-4">{SCAN_STEPS[scanStepIndex]}</p>
                     <div className="w-64 mx-auto bg-slate-200 rounded-full h-1.5">
                        <div className="h-full bg-teal-500 rounded-full transition-all duration-300" style={{width: `${scanProgress}%`}}></div>
                     </div>
                </div>
            )}

            {/* RESULTS */}
            {step === 'healing-result' && visualAnalysis && (
                <div className="animate-fade-in space-y-4">
                    
                    {/* Status Banner */}
                    <div className={`p-4 rounded-xl flex items-start gap-3 ${
                        visualAnalysis.triageStatus === 'Green' ? 'bg-emerald-50 text-emerald-900' : 
                        visualAnalysis.triageStatus === 'Yellow' ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-900'
                    }`}>
                        {visualAnalysis.triageStatus === 'Green' ? <CheckCircle className="shrink-0 mt-0.5"/> : <AlertTriangle className="shrink-0 mt-0.5"/>}
                        <div>
                            <p className="font-bold">
                                {visualAnalysis.triageStatus === 'Green' ? "Looking Good" : 
                                 visualAnalysis.triageStatus === 'Yellow' ? "Keep an Eye on This" : "Action Required"}
                            </p>
                            <p className="text-sm opacity-90">{visualAnalysis.empathyMessage}</p>
                        </div>
                    </div>

                    {/* The "Report Card" */}
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                         <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-xs text-slate-400 font-bold uppercase">Triage Status</p>
                                <p className={`text-2xl font-bold ${
                                    visualAnalysis.triageStatus === 'Green' ? 'text-emerald-600' : 
                                    visualAnalysis.triageStatus === 'Yellow' ? 'text-amber-600' : 'text-red-600'
                                }`}>{visualAnalysis.triageStatus}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-400 font-bold uppercase">Phase</p>
                                <p className="text-sm font-bold text-teal-600">{visualAnalysis.recoveryPhase}</p>
                            </div>
                         </div>
                         
                         {/* Logic vs Emotion Cards */}
                         <div className="grid grid-cols-2 gap-2">
                             <div className="bg-slate-50 p-3 rounded-xl">
                                 <div className="flex items-center gap-1 text-slate-400 mb-1"><Brain size={12}/><span className="text-[10px] uppercase font-bold">Fact</span></div>
                                 <p className="text-xs font-medium leading-tight">{visualAnalysis.logicalStat}</p>
                             </div>
                             <div className="bg-indigo-50 p-3 rounded-xl">
                                 <div className="flex items-center gap-1 text-indigo-400 mb-1"><Heart size={12}/><span className="text-[10px] uppercase font-bold">Benefit</span></div>
                                 <p className="text-xs font-medium leading-tight text-indigo-900">{visualAnalysis.emotionalBenefit}</p>
                             </div>
                         </div>
                    </div>

                    {/* Action Item */}
                    {visualAnalysis.triageStatus === 'Green' ? (
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 text-center">
                            <h3 className="font-bold text-slate-800 mb-2">You're on Track! 🏆</h3>
                            <p className="text-sm text-slate-500 mb-4">Your compliance with the daily routine is paying off.</p>
                            
                            {/* Invisible Rating - Only shown if doing well */}
                            <StarRating currentRating={rating} onRate={handleRating} />
                        </div>
                    ) : (
                        <div className="bg-red-600 text-white p-5 rounded-2xl shadow-xl shadow-red-200 text-center">
                            {visualAnalysis.triageStatus === 'Red' && (
                                <p className="font-bold mb-1 flex items-center justify-center gap-2"><Clock size={16}/> Priority Slot: {formatTime(timeLeft)}</p>
                            )}
                            <p className="text-sm opacity-90 mb-4">{visualAnalysis.advice}</p>
                            <button onClick={() => window.open(getBookingLink())} className="w-full bg-white text-red-600 font-bold py-3 rounded-xl">
                                Chat with Doctor Now
                            </button>
                        </div>
                    )}
                    
                    <button onClick={() => setStep('dashboard')} className="w-full py-3 text-slate-400 text-sm font-medium">
                        Back to Dashboard
                    </button>
                </div>
            )}
            
            {/* RATING FLOW (Feedback, Google Redirect, etc - kept from previous, just hidden until needed) */}
            {(step === 'feedback' || step === 'google-redirect' || step === 'thank-you') && (
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 animate-fade-in">
                    {step === 'feedback' && (
                        <>
                            <h3 className="font-bold text-slate-800 mb-2">{smartQuestion || "Tell us more..."}</h3>
                            <textarea 
                                className="w-full bg-slate-50 p-3 rounded-xl border border-slate-200 mb-4 text-sm"
                                rows={3}
                                placeholder="Type here..."
                                value={feedbackText}
                                onChange={(e) => setFeedbackText(e.target.value)}
                            />
                            <button onClick={() => setStep('thank-you')} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl">Submit</button>
                        </>
                    )}
                    {step === 'google-redirect' && (
                        <div className="text-center">
                            <ThumbsUp size={40} className="text-green-500 mx-auto mb-4" />
                            <h3 className="font-bold text-xl mb-2">One last favor?</h3>
                            <p className="text-sm text-slate-500 mb-6">Help others find Dr. Rao by posting your review.</p>
                            <button onClick={() => { window.open(GOOGLE_REVIEW_LINK); setStep('thank-you'); }} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2">
                                <ExternalLink size={18}/> Post on Google
                            </button>
                        </div>
                    )}
                    {step === 'thank-you' && (
                        <div className="text-center">
                             <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                 <CheckCircle size={32} />
                             </div>
                             <h3 className="font-bold text-xl">All Done!</h3>
                             <p className="text-sm text-slate-500 mb-6">Your recovery log has been updated.</p>
                             <button onClick={() => setStep('dashboard')} className="bg-slate-100 px-6 py-2 rounded-full text-sm font-bold text-slate-600">Home</button>
                        </div>
                    )}
                </div>
            )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 text-center">
             <button onClick={() => setShowAdminLogin(true)} className="text-[10px] text-slate-300 font-bold uppercase hover:text-slate-500">Admin Access</button>
        </div>
      </div>
    </div>
  );
}
