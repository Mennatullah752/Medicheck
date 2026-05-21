import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Mail, 
  Lock, 
  User, 
  ArrowLeft, 
  AlertCircle, 
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, signup, loginWithGoogle, isDemoMode } = useAuth();

  const [isSignUp, setIsSignUp] = useState(searchParams.get('signup') === 'true');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsSignUp(searchParams.get('signup') === 'true');
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password || (isSignUp && !displayName)) {
      setError("Please fill out all fields.");
      return;
    }

    try {
      setLoading(true);
      if (isSignUp) {
        await signup(email, password, displayName);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.message || "Authentication failed. Please verify credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      setLoading(true);
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.message || "Google Sign-In failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center p-6 relative overflow-hidden">
      {/* Back to Home Button */}
      <Link 
        to="/" 
        className="absolute top-6 left-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to landing
      </Link>

      {/* Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-red-500/5 rounded-full blur-[80px] pointer-events-none z-0"></div>

      <div className="w-full max-w-md z-10">
        {/* App Logo branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-3">
            <Activity className="w-10 h-10 text-med-red heartbeat-active" />
            <div className="absolute inset-0 bg-med-red/20 blur-md rounded-full scale-110"></div>
          </div>
          <h2 className="font-display font-bold text-2xl tracking-wide text-white">
            MediCheck <span className="text-med-red">AI</span>
          </h2>
          <p className="text-gray-400 text-xs mt-1">Clinical Diagnostic & Triage Console</p>
        </div>

        {/* Demo Mode Notice */}
        {isDemoMode && (
          <div className="mb-4 px-4 py-3 rounded-xl border border-yellow-500/10 bg-yellow-500/5 text-yellow-300 text-xs flex gap-2.5 items-center">
            <Database className="w-4 h-4 shrink-0" />
            <div>
              <span className="font-semibold">Local Demo Workspace:</span> Firebase config is unset. Using virtual mock database. Feel free to use any credentials to test!
            </div>
          </div>
        )}

        {/* Card containing Form */}
        <Card className="p-8" glow={true} hover={false}>
          {/* Header tabs toggle */}
          <div className="flex gap-4 border-b border-white/5 pb-4 mb-6">
            <button
              onClick={() => { setIsSignUp(false); setError(''); }}
              className={`text-sm font-bold pb-2 transition-all relative ${!isSignUp ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Sign In
              {!isSignUp && (
                <motion.div 
                  className="absolute bottom-0 left-0 w-full h-[2px] bg-med-red" 
                  layoutId="activeTabUnderline"
                />
              )}
            </button>
            <button
              onClick={() => { setIsSignUp(true); setError(''); }}
              className={`text-sm font-bold pb-2 transition-all relative ${isSignUp ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Register Account
              {isSignUp && (
                <motion.div 
                  className="absolute bottom-0 left-0 w-full h-[2px] bg-med-red" 
                  layoutId="activeTabUnderline"
                />
              )}
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  className="p-3 rounded-lg border border-red-500/10 bg-red-500/5 text-red-400 text-xs flex items-center gap-2"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {isSignUp && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="John Doe"
                    className="glass-input w-full pl-10 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@clinical.com"
                  className="glass-input w-full pl-10 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="glass-input w-full pl-10 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="glass-btn-primary py-3 font-semibold mt-2 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4.5 h-4.5 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
              ) : isSignUp ? (
                'Create Clinical Account'
              ) : (
                'Authenticate Console'
              )}
            </button>
          </form>

          {/* Social Sign-in Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="h-[1px] bg-white/5 flex-1"></div>
            <span className="text-[10px] text-gray-500 uppercase tracking-wider">Social Access</span>
            <div className="h-[1px] bg-white/5 flex-1"></div>
          </div>

          {/* Social Access Buttons */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full glass-btn-secondary py-3 flex items-center justify-center gap-2.5 hover:bg-white/10 disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.187 4.114-3.415 0-6.195-2.78-6.195-6.195s2.78-6.195 6.195-6.195c1.485 0 2.844.526 3.921 1.485l3.053-3.053C18.96 2.656 15.822 1.5 12.24 1.5 6.474 1.5 1.8 6.174 1.8 11.94s4.674 10.44 10.44 10.44c6.14 0 10.155-4.32 10.155-10.44 0-.69-.06-1.35-.18-1.956H12.24Z" />
            </svg>
            <span className="text-sm font-medium">Continue with Google</span>
          </button>
        </Card>
      </div>
    </div>
  );
}
