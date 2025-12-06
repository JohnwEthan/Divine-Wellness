
import { FeedbackData, DashboardStats, DoctorMetric } from '../types';

const STORAGE_KEY = 'divine_wellness_db_v3';

// MOCK DATA GENERATOR
const generateMockData = (): FeedbackData[] => {
  const now = new Date();
  return [
    {
      id: '1',
      patientName: "Sarah Jenkins",
      subscriptionTier: 'Premium',
      recoveryStartDate: new Date(now.getTime() - 86400000 * 3).toISOString(),
      currentDay: 3,
      dailyTasks: [
          { id: '1', label: 'Take prescribed antibiotics', completed: true },
          { id: '2', label: 'Apply ointment (2x)', completed: true },
          { id: '3', label: 'Rest for 8 hours', completed: false },
      ],
      timeline: [
        { day: 1, date: new Date(now.getTime() - 86400000 * 2).toISOString(), status: 'Complete', triageStatus: 'Green' },
        { day: 2, date: new Date(now.getTime() - 86400000 * 1).toISOString(), status: 'Complete', triageStatus: 'Green' },
        { day: 3, date: now.toISOString(), status: 'Pending' }
      ],
      rating: 5,
      comment: "Dr. Smith was amazing, painless ear cleaning.",
      category: "Doctor Behavior",
      sentiment: "Positive",
      timestamp: now.toISOString(),
      doctorName: "Dr. Smith",
      visitReason: "Procedure",
      aiVisualAnalysis: {
        status: "Normal",
        triageStatus: "Green",
        observation: "Healing well.",
        advice: "Keep dry.",
        confidence: 95,
        recoveryPhase: "Healing",
        scarProbability: "Low",
        logicalStat: "Consistent with Day 3",
        emotionalBenefit: "Ready for work"
      }
    },
    {
      id: '2',
      patientName: "Rahul M.",
      subscriptionTier: 'Standard',
      recoveryStartDate: new Date(now.getTime() - 86400000 * 5).toISOString(),
      currentDay: 5,
      dailyTasks: [
          { id: '1', label: 'Take prescribed antibiotics', completed: true },
          { id: '2', label: 'Apply ointment (2x)', completed: false },
          { id: '3', label: 'Rest for 8 hours', completed: true },
      ],
      timeline: [
        { day: 1, date: new Date(now.getTime() - 86400000 * 4).toISOString(), status: 'Complete', triageStatus: 'Green' },
        { day: 3, date: new Date(now.getTime() - 86400000 * 2).toISOString(), status: 'Skipped' },
        { day: 5, date: now.toISOString(), status: 'Pending' }
      ],
      rating: 2,
      comment: "Waited 45 minutes.",
      category: "Wait Time",
      sentiment: "Negative",
      timestamp: new Date(now.getTime() - 86400000 * 2).toISOString(),
      doctorName: "Dr. Rao",
      visitReason: "Consultation"
    }
  ];
};

export const saveFeedback = (data: FeedbackData): void => {
  const existing = getAllFeedback();
  // If ID exists, update it, otherwise add new
  const index = existing.findIndex(f => f.id === data.id);
  if (index >= 0) {
    existing[index] = data;
  } else {
    existing.unshift(data);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
};

export const getAllFeedback = (): FeedbackData[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    const mocks = generateMockData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mocks));
    return mocks;
  }
  return JSON.parse(data);
};

export const getDashboardStats = (): DashboardStats => {
  const data = getAllFeedback();
  const total = data.length;
  if (total === 0) return { totalReviews: 0, avgRating: 0, npsScore: 0, retentionPotential: 0, urgentAttention: 0, activeRecoveries: 0 };

  const ratedItems = data.filter(d => d.rating > 0);
  const sumRating = ratedItems.reduce((acc, curr) => acc + curr.rating, 0);
  const avgRating = ratedItems.length ? parseFloat((sumRating / ratedItems.length).toFixed(1)) : 0;
  
  const promoters = ratedItems.filter(d => d.rating === 5).length;
  const detractors = ratedItems.filter(d => d.rating <= 3).length;
  const npsScore = ratedItems.length ? Math.round(((promoters - detractors) / ratedItems.length) * 100) : 0;
  
  return {
    totalReviews: total,
    avgRating,
    npsScore,
    retentionPotential: data.filter(d => d.recommendedFollowUp).length,
    urgentAttention: data.filter(d => d.sentiment === 'Negative' || d.sentiment === 'Urgent' || d.aiVisualAnalysis?.triageStatus === 'Yellow' || d.aiVisualAnalysis?.triageStatus === 'Red').length,
    activeRecoveries: data.filter(d => d.timeline && d.timeline.length > 0).length
  };
};

export const getDoctorMetrics = (): DoctorMetric[] => {
  const data = getAllFeedback();
  const doctorMap: Record<string, { total: number; sum: number; sentimentSum: number }> = {};

  data.filter(d => d.rating > 0).forEach(d => {
    const name = d.doctorName?.trim() || "Unspecified";
    if (!doctorMap[name]) doctorMap[name] = { total: 0, sum: 0, sentimentSum: 0 };
    
    doctorMap[name].total += 1;
    doctorMap[name].sum += d.rating;
    
    let score = 50;
    if (d.sentiment === 'Positive') score = 100;
    if (d.sentiment === 'Negative' || d.sentiment === 'Urgent') score = 0;
    doctorMap[name].sentimentSum += score;
  });

  return Object.entries(doctorMap).map(([name, stats]) => ({
    name,
    avgRating: parseFloat((stats.sum / stats.total).toFixed(1)),
    reviewCount: stats.total,
    sentimentScore: Math.round(stats.sentimentSum / stats.total)
  })).sort((a, b) => b.avgRating - a.avgRating);
};
