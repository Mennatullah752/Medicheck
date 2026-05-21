import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  History as HistIcon, 
  Search, 
  Trash2, 
  ChevronRight, 
  Calendar,
  AlertTriangle,
  FileSpreadsheet,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Disclaimer } from '../components/Disclaimer';
import { db, isFirebaseConfigured } from '../firebase/config';
import { collection, query, where, orderBy, getDocs, doc, deleteDoc } from 'firebase/firestore';

export default function History() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState('All');

  // Load history records
  useEffect(() => {
    async function loadHistory() {
      if (!currentUser) return;
      try {
        setLoading(true);
        if (isFirebaseConfigured && db) {
          const reportsRef = collection(db, 'reports');
          const q = query(
            reportsRef, 
            where('userId', '==', currentUser.uid),
            orderBy('timestamp', 'desc')
          );
          const snap = await getDocs(q);
          const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setReports(list);
        } else {
          // Local storage check
          const allReports = JSON.parse(localStorage.getItem('medicheck_reports') || '[]');
          const userReports = allReports
            .filter(r => r.userId === currentUser.uid)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
          setReports(userReports);
        }
      } catch (err) {
        console.error("Error loading history:", err);
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [currentUser]);

  // Delete a report
  const handleDeleteReport = async (e, reportId) => {
    e.stopPropagation(); // Avoid triggering card click redirect
    if (!window.confirm("Are you sure you want to delete this screening report from your dossier? This action is permanent.")) return;

    try {
      if (isFirebaseConfigured && db) {
        await deleteDoc(doc(db, 'reports', reportId));
      } else {
        const allReports = JSON.parse(localStorage.getItem('medicheck_reports') || '[]');
        const updated = allReports.filter(r => r.id !== reportId);
        localStorage.setItem('medicheck_reports', JSON.stringify(updated));
      }
      // Update UI state
      setReports(prev => prev.filter(r => r.id !== reportId));
    } catch (err) {
      console.error("Delete report failed:", err);
      alert("Failed to delete report.");
    }
  };

  // Filter calculations
  const filteredReports = reports.filter(rep => {
    const matchesSearch = rep.symptoms.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (rep.conditions && rep.conditions.some(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesRisk = filterRisk === 'All' || rep.riskLevel?.toLowerCase() === filterRisk.toLowerCase();
    
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="flex flex-col gap-6 pt-16 md:pt-0">
      
      {/* Page Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-xl font-bold font-display text-white flex items-center gap-2">
          <HistIcon className="w-5 h-5 text-med-red" />
          Medical screening History
        </h1>
        <p className="text-xs text-gray-500">Timeline logs of past symptom analyses and AI assessments</p>
      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symptoms or diagnosed conditions..."
            className="glass-input w-full pl-10 text-sm py-2.5 outline-none"
          />
        </div>

        {/* Risk selector */}
        <select
          value={filterRisk}
          onChange={(e) => setFilterRisk(e.target.value)}
          className="glass-input text-sm py-2.5 px-4 outline-none w-full bg-dark-bg cursor-pointer"
        >
          <option value="All">All Severity Levels</option>
          <option value="High">High Severity</option>
          <option value="Medium">Medium Severity</option>
          <option value="Low">Low Severity</option>
        </select>
      </div>

      {/* Timeline Dossier Cards */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
          <div className="text-xs text-gray-500">Accessing archives...</div>
        </div>
      ) : filteredReports.length === 0 ? (
        <Card hover={false} className="py-16 text-center">
          <FileSpreadsheet className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 text-sm mb-4">No matching screening files located.</p>
          <button 
            onClick={() => navigate('/checker')}
            className="glass-btn-primary py-2 px-5 text-xs inline-flex items-center gap-2"
          >
            Run New Analysis <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Card>
      ) : (
        <div className="relative pl-6 md:pl-8 border-l border-white/5 space-y-6">
          {filteredReports.map((rep) => {
            const risk = rep.riskLevel || 'Low';
            let riskBadge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            if (risk.toLowerCase() === 'medium') riskBadge = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
            if (risk.toLowerCase() === 'high') riskBadge = 'bg-red-500/10 text-red-400 border-red-500/20';

            return (
              <div 
                key={rep.id} 
                onClick={() => navigate(`/result?id=${rep.id}`)}
                className="relative group cursor-pointer"
              >
                {/* Timeline node bullet */}
                <div className="absolute -left-[31px] md:-left-[39px] top-1.5 w-4 h-4 rounded-full border-2 border-dark-bg bg-white/10 group-hover:bg-med-red group-hover:scale-110 transition-all duration-300 z-10"></div>
                
                <Card className="hover:border-white/10 p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all duration-200">
                  <div className="overflow-hidden">
                    
                    {/* Timestamp header */}
                    <div className="text-[10px] text-gray-500 flex items-center gap-1.5 mb-2 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(rep.timestamp).toLocaleString()}</span>
                    </div>

                    {/* Symptoms preview */}
                    <h3 className="text-sm font-semibold text-white truncate max-w-[280px] sm:max-w-md md:max-w-xl group-hover:text-med-red transition-colors">
                      {rep.symptoms}
                    </h3>

                    {/* Conditions matched preview */}
                    <div className="text-[10px] text-gray-400 mt-1">
                      {rep.conditions?.slice(0, 2).map(c => c.name).join(', ')}
                      {rep.conditions?.length > 2 ? ` (+${rep.conditions.length - 2} more)` : ''}
                    </div>

                  </div>

                  <div className="flex items-center gap-4 shrink-0 justify-end">
                    {/* Risk Tag */}
                    <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${riskBadge}`}>
                      {risk}
                    </span>

                    {/* Action buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => handleDeleteReport(e, rep.id)}
                        className="p-2 rounded-lg border border-white/5 bg-white/2 hover:bg-red-500/10 hover:text-red-400 text-gray-500 hover:border-red-500/20 transition-all duration-200"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="p-2 rounded-lg border border-white/5 bg-white/2 text-gray-400 group-hover:bg-white/10 group-hover:text-white transition-all duration-200">
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
