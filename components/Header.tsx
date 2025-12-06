import React from 'react';
import { Stethoscope } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center mb-8">
      <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
        <Stethoscope className="text-white" size={32} />
      </div>
      <h1 className="text-2xl font-bold text-slate-800 text-center">
        Divine Wellness ENT
      </h1>
      <p className="text-slate-500 text-sm mt-1">Kammanhalli Branch</p>
    </div>
  );
};
