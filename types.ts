
export type Step = 'onboarding' | 'dashboard' | 'healing-check' | 'healing-result' | 'rating' | 'feedback' | 'google-redirect' | 'thank-you' | 'admin-login' | 'admin-dashboard';

export type SubscriptionTier = 'Standard' | 'Premium';

export type TriageStatus = 'Green' | 'Yellow' | 'Red';

export interface DailyTask {
  id: string;
  label: string;
  completed: boolean;
}

export interface RecoveryLog {
  day: number;
  date: string;
  status: 'Pending' | 'Complete' | 'Skipped';
  triageStatus?: TriageStatus;
  imageUrl?: string;
}

export interface FeedbackData {
  id: string;
  patientName?: string;
  subscriptionTier: SubscriptionTier;
  recoveryStartDate: string;
  currentDay: number;
  timeline: RecoveryLog[];
  dailyTasks?: DailyTask[];
  
  // Legacy/Feedback specific fields
  rating: number;
  comment: string;
  smartQuestion?: string;
  category?: string;
  sentiment?: string;
  timestamp: string;
  doctorName?: string;
  visitDate?: string;
  visitReason?: string;
  healthTip?: string;
  recommendedFollowUp?: string;
  followUpReasoning?: string;
  contact?: string;
  imageUrl?: string;
  aiVisualAnalysis?: VisualAnalysisResult;
}

export interface VisualAnalysisResult {
  status: 'Normal' | 'Concern' | 'Critical';
  triageStatus: TriageStatus; // Green, Yellow, Red
  observation: string;
  advice: string;
  quickFix?: string; 
  empathyMessage?: string;
  logicalStat: string; // "Consistent with Day 3"
  emotionalBenefit: string; // "Peace of mind"
  confidence: number;
  recoveryPhase: string;
  scarProbability: string;
}

export interface GeminiAnalysisResult {
  category: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative' | 'Urgent';
  summary: string;
}

export interface FollowUpRecommendation {
  duration: string;
  reason: string;
  aiRationale?: string;
}

export interface DoctorMetric {
  name: string;
  avgRating: number;
  reviewCount: number;
  sentimentScore: number;
}

export interface DashboardStats {
  totalReviews: number;
  avgRating: number;
  npsScore: number;
  retentionPotential: number;
  urgentAttention: number;
  activeRecoveries: number;
}
