import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, 
  FileDown, 
  LayoutDashboard, 
  ArrowLeft, 
  Activity, 
  CheckSquare,
  Sparkles,
  PhoneCall
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Disclaimer } from '../components/Disclaimer';
import { exportReportToPDF } from '../utils/pdfExport';
import { db, isFirebaseConfigured } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';

export default function AnalysisResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const reportId = searchParams.get('id');

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load report data
  useEffect(() => {
    async function loadReport() {
      if (!reportId) {
        setError("Invalid Report ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        if (isFirebaseConfigured && db) {
          const docRef = doc(db, 'reports', reportId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setReport({ id: docSnap.id, ...docSnap.data() });
          } else {
            setError("Report not found in cloud registry.");
          }
        } else {
          // Local storage check
          const allReports = JSON.parse(localStorage.getItem('medicheck_reports') || '[]');
          const found = allReports.find(r => r.id === reportId);
          if (found) {
            setReport(found);
          } else {
            setError("Report not found in local workspace registry.");
          }
        }
      } catch (err) {
        console.error("Error loading report:", err);
        setError("Error loading diagnostic records.");
      } finally {
        setLoading(false);
      }
    }

    loadReport();
  }, [reportId]);

  const handlePDFExport = () => {
    if (!report) return;
    exportReportToPDF(report, currentUser);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-med-red/20 border-t-med-red animate-spin"></div>
        <div className="text-gray-500 text-xs font-mono">Loading screening dossier...</div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 text-center">
        <ShieldAlert className="w-16 h-16 text-med-red animate-pulse" />
        <h2 className="text-xl font-bold text-white">Record Access Failed</h2>
        <p className="text-gray-400 text-sm max-w-sm">{error || "The requested clinical report is unavailable."}</p>
        <Link to="/dashboard" className="glass-btn-primary py-2 px-5 text-sm mt-4">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const risk = report.riskLevel || 'Low';
  
  // Format color tokens based on risk
  let riskColor = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
  let riskBar = 'bg-emerald-500';
  
  if (risk.toLowerCase() === 'medium') {
    riskColor = 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    riskBar = 'bg-yellow-500';
  } else if (risk.toLowerCase() === 'high') {
    riskColor = 'text-red-500 bg-red-500/10 border-red-500/20';
    riskBar = 'bg-red-500';
  }

  return (
    <div className="flex flex-col gap-6 pt-16 md:pt-0">
      
      {/* Top action header bar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold font-display text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-med-red" />
              Symptom Screening Report
            </h1>
            <p className="text-[10px] text-gray-500 font-mono">Dossier ID: MC-{report.id?.toUpperCase()}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={handlePDFExport}
            className="glass-btn-secondary text-xs flex items-center gap-2"
          >
            <FileDown className="w-4 h-4" /> Download PDF Report
          </button>
          <Link 
            to="/dashboard"
            className="glass-btn-primary py-2.5 px-4 text-xs flex items-center gap-2"
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </Link>
        </div>
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Severity & Diagnosed Conditions */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Symptoms description card */}
          <Card hover={false}>
            <div className="text-gray-500 text-[10px] font-bold uppercase tracking-wider mb-2">Submitted Symptoms</div>
            <p className="text-white text-sm leading-relaxed whitespace-pre-line italic">
              "{report.symptoms}"
            </p>
            <div className="text-[10px] text-gray-500 font-mono mt-4 flex items-center gap-2">
              <span>Timestamp: {new Date(report.timestamp).toLocaleString()}</span>
            </div>
          </Card>

          {/* Risk severity indicator card */}
          <Card hover={false} className="relative overflow-hidden">
            <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-transparent via-red-500/30 to-transparent"></div>
            
            <div className="flex justify-between items-start gap-4 mb-4">
              <div>
                <div className="text-gray-500 text-[10px] font-bold uppercase tracking-wider mb-1">Risk Assessment Status</div>
                <h3 className="text-lg font-bold font-display text-white">Clinical Severity Check</h3>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${riskColor}`}>
                {risk} Risk Level
              </span>
            </div>

            {/* Severity explanation text */}
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              {report.severityExplanation || "AI models categorize this assessment as stable, suggesting general rest and monitor guidelines."}
            </p>

            {/* Progress Gauge bar */}
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full ${riskBar}`}
                style={{ 
                  width: risk.toLowerCase() === 'high' ? '100%' : risk.toLowerCase() === 'medium' ? '60%' : '25%' 
                }}
              ></div>
            </div>
          </Card>

          {/* Diagnosed Conditions breakdown */}
          <Card hover={false}>
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2 mb-6 border-b border-white/5 pb-3">
              <Sparkles className="w-4 h-4 text-med-red" />
              Possible Conditions Identified
            </h3>

            <div className="flex flex-col gap-6">
              {report.conditions?.map((cond, index) => (
                <div key={index} className="p-4 rounded-xl border border-white/5 bg-white/2 flex flex-col gap-3">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-white">{cond.name}</h4>
                    </div>
                    {/* Probability badge */}
                    <span className="text-[10px] font-semibold text-med-teal bg-med-teal/10 px-2 py-0.5 rounded border border-med-teal/20 shrink-0">
                      {cond.probability}% Match Probability
                    </span>
                  </div>
                  
                  {/* Visual gauge */}
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-med-teal h-full"
                      style={{ width: `${cond.probability}%` }}
                    ></div>
                  </div>

                  <p className="text-gray-400 text-xs leading-relaxed mt-1">
                    {cond.explanation}
                  </p>
                </div>
              ))}
            </div>
          </Card>

        </div>

        {/* Right Column: Actions list & Emergency Trigger */}
        <div className="flex flex-col gap-6">
          
          {/* Emergency SOS warning (High risk only) */}
          {risk.toLowerCase() === 'high' && (
            <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/5 glow-red flex flex-col gap-4">
              <div className="flex items-center gap-2.5 text-med-red font-bold text-sm uppercase tracking-wider">
                <ShieldAlert className="w-5 h-5 shrink-0 animate-bounce" />
                EMERGENCY ALERT
              </div>

              {/* Specific Emergency advice */}
              <p className="text-gray-300 text-xs leading-relaxed font-medium">
                {report.emergencyWarning || "Your symptoms indicate severe indices that require medical examination. Please do not delay seeking care."}
              </p>

              <div className="h-[1px] bg-red-500/10 my-1"></div>

              {/* Direct call action */}
              <a 
                href="tel:911"
                className="w-full py-2.5 rounded-xl bg-med-red hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_25px_rgba(239,68,68,0.5)]"
              >
                <PhoneCall className="w-4 h-4" /> Dial Emergency Services (911)
              </a>

              {/* Go to nearby hospital map link */}
              <Link 
                to="/dashboard"
                className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all text-center"
              >
                View Nearby Hospital Map
              </Link>
            </div>
          )}

          {/* Recommended actions list */}
          <Card hover={false}>
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider mb-4 pb-2 border-b border-white/5">
              Recommended Care Actions
            </h3>

            <div className="flex flex-col gap-3">
              {report.recommendedActions?.map((act, index) => (
                <div key={index} className="flex gap-3 items-start text-xs text-gray-300 leading-relaxed">
                  <CheckSquare className="w-4.5 h-4.5 text-med-teal shrink-0 mt-0.5" />
                  <span>{act}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* General screening details */}
          <Card hover={false} className="bg-white/1 text-center py-6">
            <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider mb-2">Screening Model</div>
            <div className="text-xs font-mono text-white mb-4">gpt-4o-mini / MediCheck-Clinical-Triage</div>
            <button 
              onClick={handlePDFExport} 
              className="glass-btn-secondary text-[11px] w-full flex items-center justify-center gap-2"
            >
              <FileDown className="w-4.5 h-4.5" /> Save Diagnostic dossier
            </button>
          </Card>

        </div>
      </div>

      <Disclaimer />
    </div>
  );
}
