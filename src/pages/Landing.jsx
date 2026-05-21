import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Activity, 
  ShieldCheck, 
  Mic, 
  FileDown, 
  MapPin, 
  MessageSquareHeart, 
  Lock,
  ChevronRight
} from 'lucide-react';
import { Disclaimer } from '../components/Disclaimer';

export default function Landing() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const features = [
    {
      title: "Interactive AI Chatbot",
      description: "Discuss your symptoms in real-time with an intelligent chat engine powered by advanced medical logic models.",
      icon: MessageSquareHeart,
      color: "text-med-red bg-med-red/10 border-med-red/20"
    },
    {
      title: "Voice-To-Text Input",
      description: "Hands-free symptom input powered by Web Speech API. Speak naturally, and the system transcripts your symptoms in real-time.",
      icon: Mic,
      color: "text-med-teal bg-med-teal/10 border-med-teal/20"
    },
    {
      title: "Nearby Hospital Locator",
      description: "Instantly fetch nearest clinical options and physical hospitals using real-time OpenStreetMap Overpass queries and Geolocation.",
      icon: MapPin,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
    },
    {
      title: "Clinical PDF Reports",
      description: "Compile and export complete clinical screening summaries, possible conditions, and recommended actions into printable PDF documents.",
      icon: FileDown,
      color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20"
    }
  ];

  return (
    <div className="pt-24 pb-16 overflow-hidden">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 relative flex flex-col items-center text-center">
        {/* Animated Background Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[350px] h-[350px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none z-0"></div>

        <motion.div 
          className="z-10 mt-10 md:mt-16"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-red-500/20 bg-red-500/5 mb-6 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-med-red animate-pulse"></span>
            <span className="text-[10px] md:text-xs font-semibold text-red-300 uppercase tracking-widest">
              Emergency & Diagnostic Screening Assistant
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-6xl font-extrabold font-display leading-[1.1] mb-6">
            Clinical Symptom Analysis <br />
            <span className="bg-gradient-to-r from-red-500 via-red-400 to-rose-600 bg-clip-text text-transparent">
              Powered by Medical AI
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-gray-400 max-w-2xl mx-auto text-base md:text-lg mb-8 leading-relaxed">
            Get instant clinical assessments, risk levels, and recommended actions using our premium dark-themed healthcare portal. Log symptoms securely and download triage reports.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Link to="/auth?signup=true" className="glass-btn-primary px-8 py-3.5 text-base w-full sm:w-auto">
              Analyze Symptoms Now <ChevronRight className="w-5 h-5" />
            </Link>
            <a href="#features" className="glass-btn-secondary px-8 py-3.5 text-base w-full sm:w-auto">
              Explore Features
            </a>
          </div>
        </motion.div>

        {/* Pulse ECG Display Board */}
        <motion.div 
          className="w-full max-w-4xl glass-panel rounded-2xl border border-white/5 relative overflow-hidden h-48 md:h-64 flex items-center justify-center p-4 mb-24"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <div className="absolute inset-0 scanline opacity-20 pointer-events-none"></div>
          
          {/* Custom SVG Grid Background */}
          <div 
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage: 'radial-gradient(rgba(239, 68, 68, 0.15) 1px, transparent 0)',
              backgroundSize: '24px 24px'
            }}
          ></div>

          {/* Sweeping ECG Waveform SVG (Hospital Monitor style) */}
          <svg className="w-full h-full max-w-2xl z-10" viewBox="0 0 600 200" fill="none">
            <defs>
              {/* Glowing filter */}
              <filter id="ecg-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              
              {/* Sweeping linear gradient */}
              <linearGradient id="sweep-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="40%" stopColor="white" stopOpacity="0.05" />
                <stop offset="85%" stopColor="white" stopOpacity="0.4" />
                <stop offset="100%" stopColor="white" stopOpacity="1" />
              </linearGradient>
              
              {/* Mask overlay containing the sweeping gradient */}
              <mask id="hospital-sweep">
                <rect x="0" y="0" width="600" height="200" fill="black" />
                <g className="sweep-group" style={{ animation: 'ecg-sweep-animation 3.2s linear infinite' }}>
                  <rect x="-180" y="0" width="180" height="200" fill="url(#sweep-gradient)" />
                </g>
              </mask>
            </defs>

            {/* Static dim line (background history trail) */}
            <path 
              d="M 0,100 H 50 C 60,100 65,92 70,100 H 80 L 85,105 L 90,20 L 96,155 L 101,100 H 112 C 122,100 130,85 138,100 H 230 C 240,100 245,92 250,100 H 260 L 265,105 L 270,20 L 276,155 L 281,100 H 292 C 302,100 310,85 318,100 H 410 C 420,100 425,92 430,100 H 440 L 445,105 L 450,20 L 456,155 L 461,100 H 472 C 482,100 490,85 498,100 H 600" 
              stroke="#ef4444" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              opacity="0.12"
            />

            {/* Active sweeping glowing line */}
            <path 
              d="M 0,100 H 50 C 60,100 65,92 70,100 H 80 L 85,105 L 90,20 L 96,155 L 101,100 H 112 C 122,100 130,85 138,100 H 230 C 240,100 245,92 250,100 H 260 L 265,105 L 270,20 L 276,155 L 281,100 H 292 C 302,100 310,85 318,100 H 410 C 420,100 425,92 430,100 H 440 L 445,105 L 450,20 L 456,155 L 461,100 H 472 C 482,100 490,85 498,100 H 600" 
              stroke="#ef4444" 
              strokeWidth="3.2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              mask="url(#hospital-sweep)"
              filter="url(#ecg-glow)"
            />
          </svg>

          {/* Live Vitals Badges */}
          <div className="absolute bottom-4 right-4 flex gap-4 text-xs font-mono text-gray-400">
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> PULSE: 72 BPM</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span> SPO2: 98%</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> SYSTEM: ONLINE</div>
          </div>
        </motion.div>
      </div>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-12 relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">Diagnostic Features Suite</h2>
          <p className="text-gray-400 max-w-xl mx-auto">Explore the tools engineered to deliver high-fidelity clinical screening analyses instantly.</p>
        </div>

        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div 
                key={i} 
                className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between hover:-translate-y-2 hover:border-white/10 hover:bg-dark-card/90 transition-all duration-300 group"
                variants={itemVariants}
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-6 group-hover:scale-110 transition-transform ${feature.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-3">{feature.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Tech Stack Banner */}
      <section id="technology" className="max-w-7xl mx-auto px-6 py-12">
        <div className="glass-panel p-8 md:p-12 rounded-3xl border border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-cyan-500/5 pointer-events-none"></div>
          
          <div className="grid md:grid-cols-3 gap-8 items-center z-10 relative">
            <div className="md:col-span-1">
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-3">Decentralized Modern Stack</h2>
              <p className="text-gray-400 text-sm leading-relaxed">MediCheck AI leverages client-side processing, secure database integrations, and premium AI APIs for zero-overhead, hyper-responsive rendering.</p>
            </div>
            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              {[
                { name: 'React.js', desc: 'Core Engine' },
                { name: 'Tailwind CSS', desc: 'Biotech Styling' },
                { name: 'Firebase', desc: 'Secure Auth & Sync' },
                { name: 'OpenAI API', desc: 'Diagnostic LLM' }
              ].map((tech, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <div className="font-semibold text-white text-sm mb-1">{tech.name}</div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest">{tech.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer section */}
      <section id="disclaimer" className="max-w-7xl mx-auto px-6 py-6">
        <Disclaimer />
      </section>

      {/* Attribution Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-8 border-t border-white/5 mt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
        <div>
          &copy; {new Date().getFullYear()} MediCheck AI. All rights reserved.
        </div>
        <div className="flex items-center gap-2">
          <span>Developed by Eng. Mennatullah Ahmed</span>
          <a 
            href="https://github.com/mennatullah-ahmed" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-med-red hover:text-red-400 transition-colors inline-flex items-center gap-1"
            title="View Portfolio"
          >
            <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
}
