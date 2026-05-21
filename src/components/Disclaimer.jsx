import React from 'react';
import { ShieldAlert } from 'lucide-react';

export function Disclaimer({ className = '' }) {
  return (
    <div className={`p-4 rounded-xl border border-red-500/10 bg-red-500/5 text-gray-400 text-xs flex gap-3 items-start ${className}`}>
      <ShieldAlert className="w-5 h-5 text-med-red shrink-0 mt-0.5" />
      <div>
        <span className="text-white font-semibold">Medical Disclaimer:</span> MediCheck AI is an artificial intelligence symptom triage screening system designed for informational and educational guidance. It does not provide medical diagnoses, treatment plans, or emergency intervention. Always consult a licensed clinical healthcare practitioner for formal diagnoses and medical decisions. If you are experiencing a life-threatening crisis, dial 911 or visit the nearest emergency room immediately.
      </div>
    </div>
  );
}
