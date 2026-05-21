import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Activity, 
  MapPin, 
  PhoneCall, 
  FileSpreadsheet, 
  ChevronRight,
  ShieldAlert,
  Calendar,
  Compass,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Disclaimer } from '../components/Disclaimer';
import { getNearbyHospitals } from '../services/hospitals';
import { doc, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';

export default function Dashboard() {
  const { currentUser, isDemoMode } = useAuth();
  const navigate = useNavigate();

  // Hospitals State
  const [hospitals, setHospitals] = useState([]);
  const [hospitalsLoading, setHospitalsLoading] = useState(false);
  const [hospitalsError, setHospitalsError] = useState('');
  
  // Reports State
  const [recentReports, setRecentReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);

  // Load Recent Reports
  useEffect(() => {
    async function fetchRecentReports() {
      try {
        setReportsLoading(true);
        if (isFirebaseConfigured && db && currentUser) {
          const reportsRef = collection(db, 'reports');
          const q = query(
            reportsRef, 
            where('userId', '==', currentUser.uid),
            orderBy('timestamp', 'desc'),
            limit(3)
          );
          const snap = await getDocs(q);
          const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setRecentReports(list);
        } else if (currentUser) {
          // Local storage fallback
          const allReports = JSON.parse(localStorage.getItem('medicheck_reports') || '[]');
          const userReports = allReports
            .filter(r => r.userId === currentUser.uid)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 3);
          setRecentReports(userReports);
        }
      } catch (err) {
        console.error("Error loading reports:", err);
      } finally {
        setReportsLoading(false);
      }
    }

    fetchRecentReports();
  }, [currentUser]);

  // Load Hospitals Automatically
  useEffect(() => {
    handleLocateHospitals();
  }, []);

  const handleLocateHospitals = async () => {
    setHospitalsLoading(true);
    setHospitalsError('');
    try {
      const data = await getNearbyHospitals();
      setHospitals(data.slice(0, 4)); // Show closest 4
    } catch (err) {
      console.error(err);
      setHospitalsError("Unable to locate clinical facilities.");
    } finally {
      setHospitalsLoading(false);
    }
  };

  // Quick Action Handler for Emergency
  const triggerSOS = () => {
    if (window.confirm("EMERGENCY PROTOCOL:\nAre you sure you want to dial emergency services (911/112)?")) {
      window.location.href = "tel:911";
    }
  };

  return (
    <div className="flex flex-col gap-6 pt-16 md:pt-0">
      
      {/* Welcome Card Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel p-6 md:p-8 border border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-cyan-500/5 to-transparent pointer-events-none"></div>
        <div className="absolute top-1/2 right-12 -translate-y-1/2 w-48 h-48 bg-med-red/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-widest text-med-red mb-1">
              Active Triage Hub
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold mb-2 font-display">
              Welcome back, <span className="text-white">{currentUser?.displayName || 'Clinician'}</span>
            </h1>
            <p className="text-gray-400 text-sm max-w-xl">
              Your clinical dashboard is synced. Monitor vitals, launch AI-powered symptom diagnostics, and view emergency routing.
            </p>
          </div>
          <div>
            <Link to="/checker" className="glass-btn-primary py-3 px-6 text-sm flex items-center gap-2">
              Start Symptom Check <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Grid: Health Stats / Vitals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Heart Rate Stats */}
        <Card className="flex items-center justify-between" hover={false}>
          <div>
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Heart Pulse</div>
            <div className="text-3xl font-bold font-display text-white flex items-baseline gap-1">
              72 <span className="text-xs text-gray-500 font-mono">BPM</span>
            </div>
            <span className="text-[10px] text-emerald-500 font-medium">▲ Normal Rhythm</span>
          </div>
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle cx="32" cy="32" r="28" className="stroke-white/5 fill-transparent" strokeWidth="3" />
              <circle cx="32" cy="32" r="28" className="stroke-med-red fill-transparent" strokeWidth="3" strokeDasharray="175" strokeDashoffset="40" />
            </svg>
            <Heart className="w-6 h-6 text-med-red heartbeat-active" />
          </div>
        </Card>

        {/* Oxygen Levels */}
        <Card className="flex items-center justify-between" hover={false}>
          <div>
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Blood Oxygen</div>
            <div className="text-3xl font-bold font-display text-white flex items-baseline gap-1">
              98% <span className="text-xs text-gray-500 font-mono">SpO2</span>
            </div>
            <span className="text-[10px] text-emerald-500 font-medium">● Stable Saturation</span>
          </div>
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle cx="32" cy="32" r="28" className="stroke-white/5 fill-transparent" strokeWidth="3" />
              <circle cx="32" cy="32" r="28" className="stroke-med-teal fill-transparent" strokeWidth="3" strokeDasharray="175" strokeDashoffset="15" />
            </svg>
            <Activity className="w-6 h-6 text-med-teal animate-pulse" />
          </div>
        </Card>

        {/* Sync Status */}
        <Card className="flex items-center justify-between" hover={false}>
          <div>
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Systolic Vitals</div>
            <div className="text-3xl font-bold font-display text-white flex items-baseline gap-1">
              120/80 <span className="text-xs text-gray-500 font-mono">mmHg</span>
            </div>
            <span className="text-[10px] text-emerald-500 font-medium">■ Normal Range</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-gray-400" />
          </div>
        </Card>
      </div>

      {/* Main Grid: Left (Reports & Emergency) | Right (Hospitals) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recent Analyses & Emergency */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Recent Reports */}
          <Card hover={false} className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-med-red" />
                  Recent Screenings
                </h3>
                <Link to="/history" className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1">
                  View Timeline <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {reportsLoading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
                  <div className="text-xs text-gray-500">Querying report registry...</div>
                </div>
              ) : recentReports.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl bg-white/2">
                  <p className="text-gray-500 text-sm mb-4">No recent screening reports found.</p>
                  <Link to="/checker" className="glass-btn-primary py-2 px-4 text-xs inline-flex">
                    Analyze Symptoms
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {recentReports.map((report) => (
                    <div 
                      key={report.id}
                      onClick={() => navigate(`/result?id=${report.id}`)}
                      className="p-4 rounded-xl border border-white/5 bg-white/2 hover:bg-white/5 transition-all duration-200 cursor-pointer flex justify-between items-center"
                    >
                      <div className="overflow-hidden">
                        <div className="text-sm font-semibold text-white truncate max-w-[250px] sm:max-w-md">
                          {report.symptoms}
                        </div>
                        <div className="text-[10px] text-gray-500 flex items-center gap-2 mt-1">
                          <span>{new Date(report.timestamp).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{report.conditions?.length || 0} Possible Conditions</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`
                          px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                          ${report.riskLevel?.toLowerCase() === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : ''}
                          ${report.riskLevel?.toLowerCase() === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : ''}
                          ${report.riskLevel?.toLowerCase() === 'low' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : ''}
                        `}>
                          {report.riskLevel || 'Low'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Quick Actions / SOS emergency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* SOS Emergency Card */}
            <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/5 glow-red flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-med-red font-bold text-sm uppercase tracking-wider mb-2">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  EMERGENCY SOS
                </div>
                <p className="text-gray-400 text-xs leading-relaxed mb-4">
                  Experiencing chest pressure, extreme breathing distress, or acute loss of consciousness? Trigger direct dial protocol.
                </p>
              </div>
              <button 
                onClick={triggerSOS}
                className="w-full py-2.5 rounded-lg bg-med-red hover:bg-red-500 text-white font-bold text-sm shadow-[0_0_15px_rgba(239,68,68,0.4)] flex items-center justify-center gap-2 transition-all duration-300"
              >
                <PhoneCall className="w-4 h-4" /> Trigger SOS Call
              </button>
            </div>

            {/* AI Assistant Help */}
            <div className="p-6 rounded-2xl border border-cyan-500/10 bg-cyan-500/5 glow-teal flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-med-teal font-bold text-sm uppercase tracking-wider mb-2">
                  <Compass className="w-5 h-5 shrink-0" />
                  AI Triage Guide
                </div>
                <p className="text-gray-400 text-xs leading-relaxed mb-4">
                  Not sure if you need a doctor or ER? Chat with our AI screening agent. Provide voice answers or text notes easily.
                </p>
              </div>
              <Link 
                to="/checker"
                className="w-full py-2.5 rounded-lg bg-med-teal hover:bg-cyan-500 text-black font-bold text-sm shadow-[0_0_15px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 transition-all duration-300"
              >
                Launch AI Assistant
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Nearby Hospitals (OSM) */}
        <div>
          <Card hover={false} className="h-full flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-med-teal" />
                  Nearest Facilities
                </h3>
                <button 
                  onClick={handleLocateHospitals} 
                  disabled={hospitalsLoading}
                  className="text-xs text-med-teal hover:text-white transition-colors disabled:opacity-50"
                >
                  {hospitalsLoading ? 'Locating...' : 'Refresh'}
                </button>
              </div>

              {hospitalsLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
                  <div className="text-xs text-gray-500">Querying OpenStreetMap nodes...</div>
                </div>
              ) : hospitalsError ? (
                <div className="text-center py-10">
                  <p className="text-red-400 text-xs mb-2">{hospitalsError}</p>
                  <button onClick={handleLocateHospitals} className="glass-btn-secondary py-1 px-3 text-[10px]">
                    Try Again
                  </button>
                </div>
              ) : hospitals.length === 0 ? (
                <p className="text-gray-500 text-center py-10 text-xs">No medical centers identified within 10km.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {hospitals.map((hosp) => (
                    <div 
                      key={hosp.id}
                      className="p-3 rounded-xl border border-white/5 bg-white/2 flex flex-col gap-1.5 hover:border-white/10 transition-colors"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="text-xs font-bold text-white leading-snug truncate max-w-[150px] sm:max-w-[200px]">
                          {hosp.name}
                        </div>
                        <span className="text-[10px] font-semibold text-med-teal bg-med-teal/10 px-1.5 py-0.5 rounded shrink-0">
                          {hosp.distance} km
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400 truncate">
                        {hosp.address}
                      </div>
                      {hosp.phone && hosp.phone !== 'N/A' && (
                        <div className="text-[9px] text-gray-500">
                          Tel: {hosp.phone}
                        </div>
                      )}
                      <a 
                        href={hosp.mapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] font-semibold text-gray-300 hover:text-white transition-colors flex items-center gap-1 mt-1 outline-none"
                      >
                        Navigate on Maps <ChevronRight className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="pt-6 border-t border-white/5 mt-6 text-[10px] text-gray-500 flex items-center justify-between">
              <span>Data sourced from OpenStreetMap</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </div>
          </Card>
        </div>
      </div>

      {/* Bottom Disclaimer */}
      <Disclaimer className="mt-2" />
    </div>
  );
}
