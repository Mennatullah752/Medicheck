import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Mic, 
  MicOff, 
  Activity, 
  ChevronRight,
  ShieldAlert,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Disclaimer } from '../components/Disclaimer';
import { analyzeSymptoms } from '../services/openai';
import { db, isFirebaseConfigured } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';

export default function SymptomChat() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello ${currentUser?.displayName || 'there'}. I am the MediCheck AI clinical triage assistant. \n\nPlease describe the symptoms you are experiencing. Mention any details like duration, severity, or triggers.`,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  
  // Voice Input States
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef(null);

  // Diagnostic states
  const [analyzing, setAnalyzing] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setVoiceSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(prev => (prev + ' ' + transcript).trim());
      };

      rec.onerror = (err) => {
        console.error("Speech recognition error:", err);
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, analyzing]);

  // Voice Toggle
  const toggleListening = () => {
    if (!voiceSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Send message
  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: inputText.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setAnalyzing(true);

    try {
      // Simulate follow-up question logic from clinical bot.
      // If user has only sent 1 message, ask for duration/severity.
      // If 2 messages, suggest compiling report.
      const userMessageCount = messages.filter(m => m.sender === 'user').length + 1;
      let replyText = "";
      
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulated diagnostic delay

      if (userMessageCount === 1) {
        replyText = "Understood. To help me narrow this down, could you tell me: \n1. How long have you felt this way?\n2. On a scale of 1 to 10, how severe is the discomfort?\n3. Do you have any secondary symptoms like fever, nausea, or sweating?";
      } else {
        replyText = "Thank you. I have captured sufficient details regarding your symptoms. \n\nI am ready to run the final clinical analysis models. Please click 'Compile Diagnostic Report' below to generate your possible conditions, risk levels, and custom care sheets.";
      }

      setMessages(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'assistant',
        text: replyText,
        timestamp: new Date()
      }]);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Compile final AI diagnostic report
  const compileDiagnosticReport = async () => {
    setIsCompiling(true);
    try {
      // Extract all user messages to formulate core symptoms
      const userTexts = messages
        .filter(m => m.sender === 'user')
        .map(m => m.text)
        .join(". ");

      const symptomsSummary = userTexts || "Patient reported general physical checkup.";

      // Call OpenAI API (includes local simulation inside service if API key is missing)
      const analysisResult = await analyzeSymptoms(symptomsSummary, messages);

      const reportData = {
        userId: currentUser.uid,
        symptoms: symptomsSummary,
        ...analysisResult,
        timestamp: new Date().toISOString()
      };

      let reportId = '';

      if (isFirebaseConfigured && db) {
        // Save to Firestore
        const docRef = await addDoc(collection(db, 'reports'), reportData);
        reportId = docRef.id;
      } else {
        // Save to LocalStorage
        const localReports = JSON.parse(localStorage.getItem('medicheck_reports') || '[]');
        reportId = 'report_' + Math.random().toString(36).substr(2, 9);
        localReports.push({ id: reportId, ...reportData });
        localStorage.setItem('medicheck_reports', JSON.stringify(localReports));
      }

      // Navigate to results page
      navigate(`/result?id=${reportId}`);

    } catch (err) {
      console.error("Failed to compile diagnostic report:", err);
      alert("An error occurred during medical analysis. Please retry.");
    } finally {
      setIsCompiling(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] pt-16 md:pt-0">
      
      {/* Top Header */}
      <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-4 shrink-0">
        <div>
          <h1 className="text-xl font-bold font-display text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-med-red" />
            AI Symptom Screening Console
          </h1>
          <p className="text-xs text-gray-500">Respond to questions to construct your assessment file</p>
        </div>

        {/* Compile Button Trigger */}
        {messages.some(m => m.sender === 'user') && (
          <button
            onClick={compileDiagnosticReport}
            disabled={isCompiling}
            className="glass-btn-primary py-2 px-4 text-xs font-semibold flex items-center gap-2 glow-red shrink-0"
          >
            {isCompiling ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Compiling...
              </>
            ) : (
              <>
                Compile Diagnostic Report <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </div>

      {/* Main chat window */}
      <Card hover={false} className="flex-1 flex flex-col p-4 overflow-hidden relative border border-white/5">
        <div className="absolute inset-0 scanline opacity-5 pointer-events-none"></div>

        {/* Scrollable messages container */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-4 mb-4">
          {messages.map((msg) => (
            <div 
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`
                  max-w-[85%] sm:max-w-[70%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line
                  ${msg.sender === 'user' 
                    ? 'bg-gradient-to-br from-red-600 to-red-500 text-white rounded-tr-none shadow-[0_0_15px_rgba(239,68,68,0.15)]' 
                    : 'bg-white/5 border border-white/5 text-gray-200 rounded-tl-none'}
                `}
              >
                {msg.text}
                <div className={`text-[9px] mt-1.5 ${msg.sender === 'user' ? 'text-white/60' : 'text-gray-500'} font-mono text-right`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {analyzing && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none p-4 flex gap-1.5 items-center">
                <span className="w-2 h-2 rounded-full bg-med-red animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-med-red animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-med-red animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="flex gap-2 shrink-0 border-t border-white/5 pt-4">
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`
              p-3.5 rounded-xl border transition-all duration-300 flex items-center justify-center shrink-0
              ${isListening 
                ? 'bg-med-red border-med-red text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]' 
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'}
              ${!voiceSupported ? 'opacity-35 cursor-not-allowed' : ''}
            `}
            title={voiceSupported ? (isListening ? 'Stop recording voice' : 'Record symptoms via voice') : 'Voice dictation not supported in browser'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Listening to symptoms..." : "Type symptoms here (e.g. coughing, headache, chest discomfort)..."}
            className="glass-input flex-1 text-sm py-3 px-4 focus:border-med-red/50 focus:ring-med-red/20 outline-none"
            disabled={isCompiling}
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={isCompiling || !inputText.trim()}
            className="p-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-medium shadow-[0_0_10px_rgba(239,68,68,0.2)] hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all flex items-center justify-center shrink-0 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </Card>
      
      {/* Safety Alert Badge */}
      <div className="mt-4 shrink-0">
        <Disclaimer />
      </div>
    </div>
  );
}
