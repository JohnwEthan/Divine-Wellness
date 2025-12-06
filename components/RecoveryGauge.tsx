
import React, { useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, CheckSquare, Square } from 'lucide-react';
import { DailyTask } from '../types';

interface RecoveryGaugeProps {
  triageStatus: 'Green' | 'Yellow' | 'Red';
  phase: string;
  tasks?: DailyTask[];
  onTaskToggle?: (id: string) => void;
  scarProbability?: string;
}

export const RecoveryGauge: React.FC<RecoveryGaugeProps> = ({ triageStatus, phase, tasks = [], onTaskToggle, scarProbability }) => {
  
  // Determine UI based on Triage Status
  let statusColor = 'bg-emerald-50 text-emerald-600 border-emerald-100';
  let Icon = CheckCircle;
  let statusText = "On Track";
  
  if (triageStatus === 'Yellow') {
    statusColor = 'bg-amber-50 text-amber-600 border-amber-100';
    Icon = AlertTriangle;
    statusText = "Monitor Closely";
  } else if (triageStatus === 'Red') {
    statusColor = 'bg-red-50 text-red-600 border-red-100';
    Icon = XCircle;
    statusText = "Action Required";
  }

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="space-y-4">
        {/* Traffic Light Status Card */}
        <div className={`p-5 rounded-2xl border-2 ${statusColor} shadow-sm flex items-center justify-between`}>
            <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-70">Daily Analysis</p>
                <h3 className="text-2xl font-bold">{statusText}</h3>
                <p className="text-sm opacity-90 mt-1">{phase}</p>
            </div>
            <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 bg-white ${statusColor.replace('bg-', 'border-')}`}>
                <Icon size={32} strokeWidth={2.5} />
            </div>
        </div>

        {/* Interactive Daily Ritual Checklist */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-end mb-4">
                <div>
                    <h4 className="font-bold text-slate-800 text-lg">Daily Rituals</h4>
                    <p className="text-xs text-slate-400">Your 2-way commitment to healing</p>
                </div>
                <div className="text-right">
                    <span className="text-2xl font-bold text-teal-600">{completedTasks}/{totalTasks}</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-100 rounded-full mb-6 overflow-hidden">
                <div 
                    className="h-full bg-teal-500 transition-all duration-500 ease-out" 
                    style={{width: `${progress}%`}}
                ></div>
            </div>

            <div className="space-y-3">
                {tasks.map((task) => (
                    <button 
                        key={task.id}
                        onClick={() => onTaskToggle && onTaskToggle(task.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                            task.completed 
                            ? 'bg-teal-50 border-teal-100 text-teal-800' 
                            : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'
                        }`}
                    >
                        {task.completed ? (
                            <CheckSquare className="shrink-0 text-teal-600" />
                        ) : (
                            <Square className="shrink-0 text-slate-300" />
                        )}
                        <span className={`text-sm font-medium ${task.completed ? 'line-through opacity-70' : ''}`}>
                            {task.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    </div>
  );
};
