import React, { useState, useEffect } from 'react';
import { 
  User, 
  KeyRound, 
  Check, 
  Eye, 
  EyeOff, 
  Info,
  Activity,
  LogOut,
  Sparkles,
  ClipboardList
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Disclaimer } from '../components/Disclaimer';

export default function Profile() {
  const { currentUser, updateProfile, logout, isDemoMode } = useAuth();

  // Profile Form States
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [age, setAge] = useState(currentUser?.age || '');
  const [gender, setGender] = useState(currentUser?.gender || '');
  const [allergies, setAllergies] = useState(currentUser?.allergies || '');
  const [conditions, setConditions] = useState(currentUser?.conditions || '');

  // API Config State
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  // Status indicators
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [keySuccess, setKeySuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load API Key on load
  useEffect(() => {
    const savedKey = localStorage.getItem('medicheck_openai_key') || '';
    setApiKey(savedKey);
  }, []);

  // Save profile attributes
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaveSuccess(false);

    try {
      await updateProfile({
        displayName,
        age,
        gender,
        allergies,
        conditions
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Save profile attributes failed:", err);
      alert("Failed to update profile attributes.");
    } finally {
      setLoading(false);
    }
  };

  // Save API key locally
  const handleSaveApiKey = (e) => {
    e.preventDefault();
    setKeySuccess(false);
    
    if (apiKey.trim()) {
      localStorage.setItem('medicheck_openai_key', apiKey.trim());
    } else {
      localStorage.removeItem('medicheck_openai_key');
    }
    
    setKeySuccess(true);
    setTimeout(() => setKeySuccess(false), 3000);
  };

  // Clear API key locally
  const handleClearApiKey = () => {
    localStorage.removeItem('medicheck_openai_key');
    setApiKey('');
    setKeySuccess(true);
    setTimeout(() => setKeySuccess(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6 pt-16 md:pt-0">
      
      {/* Page Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-xl font-bold font-display text-white flex items-center gap-2">
          <User className="w-5 h-5 text-med-red" />
          Patient Profile & Settings
        </h1>
        <p className="text-xs text-gray-500">Configure your clinical vitals parameters and API system keys</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
        
        {/* Left Column: User Profile Form */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card hover={false}>
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
              <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
                <ClipboardList className="w-4.5 h-4.5 text-med-red" />
                Vitals & Patient Attributes
              </h3>
              {saveSuccess && (
                <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Synced successfully
                </span>
              )}
            </div>

            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Patient Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="glass-input text-xs py-2 px-3 outline-none w-full"
                />
              </div>

              {/* Age */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Biological Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 34"
                  className="glass-input text-xs py-2 px-3 outline-none w-full"
                />
              </div>

              {/* Gender */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Biological Sex</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="glass-input text-xs py-2 px-3 outline-none w-full bg-dark-bg cursor-pointer"
                >
                  <option value="">Select gender...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Voids spacer */}
              <div></div>

              {/* Allergies */}
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Known Allergies</label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="e.g. Penicillin, Pollen, Nuts (leave blank if none)"
                  className="glass-input text-xs py-2 px-3 outline-none w-full"
                />
              </div>

              {/* Pre-existing conditions */}
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pre-existing Medical Conditions</label>
                <textarea
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. Type-II Diabetes, High Blood Pressure, Asthma..."
                  rows="3"
                  className="glass-input text-xs py-2 px-3 outline-none w-full resize-none"
                ></textarea>
              </div>

              <div className="sm:col-span-2 mt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="glass-btn-primary py-2 px-6 text-xs font-bold disabled:opacity-50"
                >
                  {loading ? 'Syncing Records...' : 'Save Patient Attributes'}
                </button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Column: API settings & info card */}
        <div className="flex flex-col gap-6">
          
          {/* OpenAI Configuration */}
          <Card hover={false}>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
              <h3 className="text-xs font-bold font-display uppercase tracking-wider text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-med-red" />
                API Console Config
              </h3>
              {keySuccess && (
                <span className="text-[10px] text-emerald-400 font-bold">Updated</span>
              )}
            </div>

            <p className="text-gray-400 text-[11px] leading-relaxed mb-4">
              Enter your personal OpenAI API Key below to unlock live, customized medical assessments. The key is saved locally in your browser's secure storage.
            </p>

            <form onSubmit={handleSaveApiKey} className="flex flex-col gap-3">
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-proj-..."
                  className="glass-input text-xs py-2 pr-10 pl-3 outline-none w-full font-mono placeholder-gray-600"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2 top-1.5 p-1 text-gray-500 hover:text-white transition-colors"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="glass-btn-primary py-2 px-4 text-[10px] font-bold flex-1"
                >
                  Save API Key
                </button>
                {apiKey && (
                  <button
                    type="button"
                    onClick={handleClearApiKey}
                    className="glass-btn-secondary py-2 px-3 text-[10px] font-bold"
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>

            {/* Note on default demo mode */}
            <div className="mt-4 p-3 rounded-lg bg-white/2 border border-white/5 flex gap-2 items-start text-[10px] text-gray-500 leading-relaxed">
              <Sparkles className="w-4 h-4 text-med-teal shrink-0 mt-0.5" />
              <span>
                If no API key is supplied, MediCheck AI runs in <strong>Local Simulation Mode</strong>. Vitals calculations, hospital navigation, and report formatting remain fully operational.
              </span>
            </div>
          </Card>

          {/* User profile card summary */}
          <Card hover={false} className="flex flex-col items-center p-6 text-center">
            <div className="w-20 h-20 rounded-full border border-white/10 p-1 bg-white/5 mb-4 relative flex items-center justify-center overflow-hidden">
              <img 
                src={currentUser?.photoURL} 
                alt="user avatar" 
                className="w-full h-full rounded-full bg-dark-bg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-red-500/20 to-transparent"></div>
            </div>
            
            <h4 className="text-sm font-bold text-white mb-0.5">{currentUser?.displayName}</h4>
            <span className="text-[10px] font-mono text-gray-500 mb-4">{currentUser?.email}</span>
            
            <div className="h-[1px] bg-white/5 w-full my-2"></div>

            <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-4">
              Workspace Type: {isDemoMode ? 'Sandbox Local' : 'Cloud Sync'}
            </div>
          </Card>

        </div>
      </div>

      <Disclaimer />
    </div>
  );
}
