import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageCircle, 
  Heart, 
  Wind, 
  BookOpen, 
  Calendar, 
  AlertTriangle, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Send, 
  User, 
  Bot,
  Sparkles,
  ArrowRight,
  ChevronUp,
  Smile,
  Frown,
  Meh,
  Zap,
  Volume2,
  VolumeX,
  ShieldCheck,
  Instagram,
  Twitter,
  Github
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { chatWithBuddy } from './lib/gemini';
import { cn } from './lib/utils';

// --- Types ---
type Section = 'home' | 'chat' | 'wellness' | 'mood' | 'journal' | 'emergency';

interface MoodEntry {
  mood: string;
  timestamp: number;
}

interface JournalEntry {
  id: string;
  content: string;
  timestamp: number;
}

// --- Components ---

const Background = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none gradient-bg">
    {/* Floating Particles */}
    {[...Array(15)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 bg-white/20 rounded-full"
        initial={{ 
          x: Math.random() * window.innerWidth, 
          y: Math.random() * window.innerHeight 
        }}
        animate={{
          y: [0, -40, 0],
          opacity: [0.1, 0.5, 0.1],
        }}
        transition={{
          duration: 3 + Math.random() * 5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
        }}
      />
    ))}
  </div>
);

const Navbar = ({ activeSection, setActiveSection, darkMode, setDarkMode }: { 
  activeSection: Section, 
  setActiveSection: (s: Section) => void,
  darkMode: boolean,
  setDarkMode: (d: boolean) => void
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems: { label: string, id: Section, icon: React.ReactNode }[] = [
    { label: 'Home', id: 'home', icon: <Sparkles size={18} /> },
    { label: 'AI Chat', id: 'chat', icon: <MessageCircle size={18} /> },
    { label: 'Wellness', id: 'wellness', icon: <Heart size={18} /> },
    { label: 'Journal', id: 'journal', icon: <BookOpen size={18} /> },
    { label: 'Safety', id: 'emergency', icon: <AlertTriangle size={18} /> },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      scrolled ? "py-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-lg shadow-sm" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setActiveSection('home')}
        >
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
            <Heart size={24} fill="white" />
          </div>
          <span className="text-xl font-display font-bold tracking-tight">
            SoulSync <span className="text-indigo-400">Buddy</span>
          </span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                activeSection === item.id 
                  ? "bg-white/10 text-indigo-400 shadow-sm" 
                  : "text-slate-400 hover:text-white"
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors text-slate-600 dark:text-slate-400"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <button 
            className="md:hidden p-2 text-slate-600 dark:text-slate-400"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-6 flex flex-col gap-4 md:hidden shadow-xl"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setIsOpen(false);
                }}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl transition-all",
                  activeSection === item.id 
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300" 
                    : "text-slate-600 dark:text-slate-400"
                )}
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const BreathingExercise = () => {
  const [stage, setStage] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [isActive, setIsActive] = useState(false);
  const [timer, setTimer] = useState(4);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => {
        setTimer((t) => {
          if (t === 1) {
            if (stage === 'Inhale') { setStage('Hold'); return 4; }
            if (stage === 'Hold') { setStage('Exhale'); return 4; }
            if (stage === 'Exhale') { setStage('Rest'); return 4; }
            if (stage === 'Rest') { setStage('Inhale'); return 4; }
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, stage]);

  return (
    <div className="flex flex-col items-center justify-center py-10 gap-8">
      <div className="relative">
        <motion.div 
          animate={{
            scale: isActive ? (stage === 'Inhale' ? 1.5 : (stage === 'Exhale' ? 1 : (stage === 'Hold' ? 1.5 : 1))) : 1,
            opacity: isActive ? (stage === 'Rest' ? 0.4 : 1) : 0.6
          }}
          transition={{ duration: stage === 'Hold' || stage === 'Rest' ? 0 : 4, ease: "easeInOut" }}
          className="w-48 h-48 rounded-full bg-indigo-500/10 border-2 border-indigo-500/30 flex items-center justify-center shadow-2xl relative z-10"
        >
          <div className="text-indigo-300 font-display font-medium text-2xl flex flex-col items-center">
            <span>{isActive ? stage : 'Ready?'}</span>
            {isActive && <span className="text-4xl font-bold mt-2 text-white">{timer}</span>}
          </div>
        </motion.div>
        
        {/* Ripple effect */}
        {isActive && stage === 'Inhale' && (
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-indigo-500/20 -z-10 shadow-[0_0_20px_rgba(129,140,248,0.4)]"
          />
        )}
      </div>

      <button
        onClick={() => {
          setIsActive(!isActive);
          setStage('Inhale');
          setTimer(4);
        }}
        className={cn(
          "px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 active:scale-95",
          isActive ? "bg-white/10 text-slate-300" : "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
        )}
      >
        {isActive ? 'Stop' : 'Start Box Breathing'}
      </button>

      <p className="max-w-xs text-center text-slate-500 text-sm leading-relaxed">
        The box breathing technique (4-4-4-4) helps reduce stress by calming your nervous system.
      </p>
    </div>
  );
};

const ChatCompanion = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', content: string, timestamp: number }[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    
    const userMsg = { role: 'user' as const, content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      history.push({ role: 'user', parts: [{ text: input }] });

      const response = await chatWithBuddy(history);
      setMessages(prev => [...prev, { role: 'model', content: response || "I'm here for you, but I'm having a little trouble thinking. Could you try again?", timestamp: Date.now() }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', content: "I'm so sorry, I hit a snag. Please don't feel discouraged, I'm still here to listen. Check your connection or try again later.", timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-2xl mx-auto glass rounded-3xl overflow-hidden mt-8 shadow-2xl transition-all">
      <div className="bg-white/5 border-b border-white/10 p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500/20 border border-indigo-400/30 rounded-full flex items-center justify-center backdrop-blur-md">
            <Bot size={24} className="text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold flex items-center gap-2">SoulSync Buddy<div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" /></h3>
            <p className="text-[10px] text-slate-400 italic">Always Listening • Online</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400"><ChevronUp size={18} /></button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-transparent">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <Bot size={48} className="text-indigo-500/30 animate-pulse" />
            <p className="max-w-xs text-slate-400 font-medium italic">"I'm here to listen without judgment. How has your mind been feeling lately?"</p>
            <div className="flex flex-wrap justify-center gap-2">
              {['I feel stressed', 'I am lonely', 'Academic pressure', 'Help me relax'].map((hint) => (
                <button 
                  key={hint}
                  onClick={() => setInput(hint)}
                  className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-400 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                >
                  {hint}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <motion.div
            key={m.timestamp}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "flex w-full",
              m.role === 'user' ? "justify-end" : "justify-start"
            )}
          >
            <div className={cn(
              "max-w-[85%] p-4 rounded-2xl",
              m.role === 'user' 
                ? "bg-indigo-600/80 text-white rounded-tr-none shadow-lg shadow-indigo-600/10" 
                : "bg-white/5 backdrop-blur-md border border-white/10 dark:text-slate-200 text-slate-300 rounded-tl-none"
            )}>
              <div className="prose prose-sm dark:prose-invert prose-p:text-slate-300 prose-strong:text-indigo-300 max-w-none">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
              <p className={cn("text-[10px] mt-2 opacity-50", m.role === 'user' ? "text-right" : "text-left")}>
                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </motion.div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
             <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-1 items-center">
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
             </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white/5 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Write your thoughts..."
            className="flex-1 px-4 py-3 bg-slate-900 border border-white/10 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-100 placeholder:text-slate-500 text-sm"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-500 disabled:opacity-50 transition-all transform active:scale-90 shadow-lg shadow-indigo-600/20"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const MoodTracker = () => {
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [selectedToday, setSelectedToday] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('soulSync_moods');
    if (saved) setMoods(JSON.parse(saved));
  }, []);

  const addMood = (mood: string) => {
    const newEntry = { mood, timestamp: Date.now() };
    const updated = [...moods, newEntry];
    setMoods(updated);
    setSelectedToday(mood);
    localStorage.setItem('soulSync_moods', JSON.stringify(updated));
  };

  const moodEmojis: Record<string, { icon: React.ReactNode, color: string, label: string }> = {
    'happy': { icon: <Smile className="text-yellow-500" />, color: 'bg-yellow-50', label: 'Happy' },
    'sad': { icon: <Frown className="text-blue-500" />, color: 'bg-blue-50', label: 'Sad' },
    'anxious': { icon: <Zap className="text-purple-500" />, color: 'bg-purple-50', label: 'Anxious' },
    'tired': { icon: <Meh className="text-slate-500" />, color: 'bg-slate-50', label: 'Tired' },
    'angry': { icon: <AlertTriangle className="text-red-500" />, color: 'bg-red-50', label: 'Angry' },
    'motivated': { icon: <Sparkles className="text-green-500" />, color: 'bg-green-50', label: 'Grateful' },
  };

  return (
    <div className="p-8 glass rounded-[2rem] space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500">How are you feeling today?</h3>
        <Calendar size={18} className="text-slate-600" />
      </div>
      
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {Object.entries(moodEmojis).map(([key, { icon, color, label }]) => (
          <button
            key={key}
            onClick={() => addMood(key)}
            className={cn(
              "flex flex-col items-center gap-2 p-4 rounded-2xl transition-all hover:bg-white/5 border border-white/5 cursor-pointer flex-1",
              selectedToday === key ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-300" : "text-slate-400 group-hover:text-white"
            )}
          >
            <div className="transform group-hover:scale-125 transition-transform duration-300">
              {React.cloneElement(icon as React.ReactElement<{ size: number }>, { size: 32 })}
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">{label}</span>
          </button>
        ))}
      </div>

      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs text-slate-400 text-center">Consistent tracking helps you understand your emotional patterns.</p>
      </div>
    </div>
  );
};

const JournalSection = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState('');
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('soulSync_journal');
    if (saved) setEntries(JSON.parse(saved));
  }, []);

  const saveEntry = () => {
    if (!currentEntry.trim()) return;
    const newEntry = {
      id: Math.random().toString(36).substr(2, 9),
      content: currentEntry,
      timestamp: Date.now()
    };
    const updated = [newEntry, ...entries];
    setEntries(updated);
    setCurrentEntry('');
    setShowEditor(false);
    localStorage.setItem('soulSync_journal', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold font-display">Private Journal</h3>
          <p className="text-slate-500 text-sm">Your thoughts are safe and stored only on this device.</p>
        </div>
        <button 
          onClick={() => setShowEditor(!showEditor)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition-colors"
        >
          {showEditor ? <X size={18} /> : <BookOpen size={18} />}
          <span>{showEditor ? 'Cancel' : 'New Entry'}</span>
        </button>
      </div>

      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 space-y-4">
              <textarea
                value={currentEntry}
                onChange={(e) => setCurrentEntry(e.target.value)}
                placeholder="What's on your mind today? Don't worry about spelling or making sense..."
                className="w-full h-40 py-4 focus:outline-none text-slate-200 bg-transparent resize-none leading-relaxed placeholder:text-slate-500"
              />
              <div className="flex justify-end">
                <button 
                  onClick={saveEntry}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 shadow-md transition-all font-medium"
                >
                  Save Entry
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {entries.map((entry) => (
          <motion.div 
            key={entry.id}
            layout
            className="p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all group"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">
                {new Date(entry.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="text-[10px] text-slate-500">
                {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-slate-300 line-clamp-3 leading-relaxed group-hover:text-white transition-colors">{entry.content}</p>
          </motion.div>
        ))}
        {entries.length === 0 && !showEditor && (
          <div className="col-span-full py-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <BookOpen size={48} className="opacity-20" />
            <p>Your journey begins with a single word.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Affirmations = () => {
  const quotes = [
    "You are enough just as you are.",
    "This moment is temporary, your strength is permanent.",
    "Be gentle with yourself. You're doing your best.",
    "Small steps are still progress.",
    "Your feelings are valid, and they don't define your entire future.",
    "It's okay to not have all the answers right now.",
    "You've survived 100% of your hardest days. You are resilient."
  ];
  
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(c => (c + 1) % quotes.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8 glass rounded-3xl text-center bg-white/5 relative overflow-hidden border border-white/5">
      <div className="absolute -top-4 -left-4 text-white/5 rotate-12 pointer-events-none"><Sparkles size={100} /></div>
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="relative z-10"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400 mb-4 block">Daily Affirmation</span>
          <p className="text-2xl font-serif italic text-white leading-tight opacity-90">"{quotes[current]}"</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const EmergencyResources = () => {
  const resources = [
    { title: 'National Suicide Prevention Lifeline', desc: 'Available 24/7 for anyone in distress.', contact: '988' },
    { title: 'Crisis Text Line', desc: 'Connect with a crisis counselor by texting.', contact: 'HOME to 741741' },
    { title: 'The Trevor Project', desc: 'Crisis support for LGBTQ young people.', contact: '1-866-488-7386' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-8 rounded-[2rem] bg-indigo-900/20 border border-indigo-500/20 flex flex-col md:flex-row gap-8 items-center backdrop-blur-md">
      <div className="w-20 h-20 shrink-0 bg-indigo-600 text-white rounded-3xl flex items-center justify-center shadow-lg shadow-indigo-600/20 animate-pulse">
        <AlertTriangle size={40} />
      </div>
      <div className="flex-1 space-y-4 text-center md:text-left">
        <h2 className="text-3xl font-display font-bold text-white">You Are Not Alone</h2>
        <p className="text-slate-400 leading-relaxed">
          If you are experiencing a mental health emergency or feeling suicidal, please reach out for professional help immediately. 
          SoulSync Buddy is a supportive companion, but it cannot replace professional clinical help.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
          {resources.map((r) => (
            <div key={r.title} className="p-4 bg-white/5 rounded-xl border border-white/5">
              <h4 className="font-bold text-indigo-300 text-sm mb-1">{r.title}</h4>
              <p className="text-xs text-slate-500 mb-2">{r.desc}</p>
              <div className="bg-indigo-500/20 px-3 py-1 rounded-full text-indigo-400 font-bold text-xs inline-block">
                {r.contact}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Page Structures ---

const HomeHero = ({ onStart }: { onStart: () => void }) => (
  <section className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6 relative overflow-visible">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-400 text-sm font-medium"
    >
      <Sparkles size={16} />
      <span>Private AI Emotional Support</span>
    </motion.div>

    <motion.h1 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="text-6xl md:text-[8rem] font-sans font-bold tracking-tight text-white mb-6 max-w-5xl leading-[0.9]"
    >
      You Don’t Have To <br/>
      Carry Everything <span className="italic font-serif text-indigo-300">Alone.</span>
    </motion.h1>
    
    <motion.p 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="text-lg md:text-xl text-slate-400 max-w-lg mb-10 leading-relaxed font-light"
    >
      Private AI emotional support for stress, overthinking, and finding your daily peace.
    </motion.p>

    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="flex flex-col sm:flex-row gap-4"
    >
      <button 
        onClick={onStart}
        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-600/20 transition-all border border-indigo-500/50"
      >
        Start Chatting
      </button>
      <button 
        onClick={() => {
           const wellness = document.getElementById('wellness-tools');
           wellness?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="px-8 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl font-semibold transition-all"
      >
        Explore Tools
      </button>
    </motion.div>

    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1 }}
      className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce cursor-pointer"
      onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
    >
      <div className="w-6 h-10 border-2 border-slate-300 rounded-full flex justify-center p-2">
        <div className="w-1 h-2 bg-slate-300 rounded-full" />
      </div>
    </motion.div>
  </section>
);

const Footer = () => (
  <footer className="bg-slate-900/50 backdrop-blur-md border-t border-white/5 text-slate-400 py-16 px-6 mt-20">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="col-span-1 md:col-span-2 space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Heart size={20} fill="white" className="text-white" />
          </div>
          <span className="text-2xl font-display font-bold text-white tracking-tight">SoulSync <span className="text-indigo-400">Buddy</span></span>
        </div>
        <p className="max-w-sm leading-relaxed text-sm">
          The sanctuary for student mental wellness. Privacy-first AI companionship designed to help you navigate through the complexities of life.
        </p>
        <div className="flex gap-4">
          <button className="p-2 bg-white/5 rounded-lg hover:text-white transition-colors border border-white/5"><Instagram size={18} /></button>
          <button className="p-2 bg-white/5 rounded-lg hover:text-white transition-colors border border-white/5"><Twitter size={18} /></button>
          <button className="p-2 bg-white/5 rounded-lg hover:text-white transition-colors border border-white/5"><Github size={18} /></button>
        </div>
      </div>
      
      <div>
        <h4 className="text-white font-bold mb-6 flex items-center gap-2 text-sm">
          <ShieldCheck size={16} className="text-indigo-400" />
          Privacy First
        </h4>
        <ul className="space-y-4 text-xs">
          <li>100% Anonymous</li>
          <li>Local Data Storage</li>
          <li>No Tracking</li>
          <li>AI Guardrails Active</li>
        </ul>
      </div>

      <div>
        <h4 className="text-white font-bold mb-6 text-sm">Quick Links</h4>
        <ul className="space-y-4 text-xs">
          <li className="hover:text-indigo-400 cursor-pointer transition-colors">Wellness Tools</li>
          <li className="hover:text-indigo-400 cursor-pointer transition-colors">AI Chat</li>
          <li className="hover:text-indigo-400 cursor-pointer transition-colors">Crisis Resources</li>
          <li className="hover:text-indigo-400 cursor-pointer transition-colors">About Buddy</li>
        </ul>
      </div>
    </div>
    
    <div className="max-w-7xl mx-auto border-t border-white/5 mt-16 pt-8 text-center text-xs text-slate-500">
      <p>© {new Date().getFullYear()} SoulSync Buddy. Not a replacement for professional medical advice. If in crisis, call emergency services.</p>
    </div>
  </footer>
);

export default function App() {
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [darkMode, setDarkMode] = useState(false);
  const [scrolledToTop, setScrolledToTop] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrolledToTop(window.scrollY < 100);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={cn("min-h-screen font-sans")}>
      <Background />
      <Navbar activeSection={activeSection} setActiveSection={setActiveSection} darkMode={darkMode} setDarkMode={setDarkMode} />
      
      <main className="max-w-7xl mx-auto pt-24 pb-20 px-6">
        <AnimatePresence mode="wait">
          {activeSection === 'home' && (
            <motion.div 
               key="home"
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }}
               className="space-y-32"
            >
              <HomeHero onStart={() => setActiveSection('chat')} />
              
              <div id="wellness-tools" className="space-y-20">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                   <div className="space-y-8 flex flex-col justify-between">
                     <div>
                       <h2 className="text-4xl font-display font-bold mb-4">Your Wellness Toolbox</h2>
                       <p className="text-slate-500 text-lg leading-relaxed">
                         Multiple ways to find peace. Whether it's through tracking your moods, 
                         journaling your thoughts, or guided breathing — find what works for you.
                       </p>
                     </div>
                     <Affirmations />
                     <MoodTracker />
                   </div>
                   <div className="glass rounded-[2rem] p-8 flex flex-col items-center justify-center">
                     <h3 className="text-2xl font-bold font-display mb-4">Breathing Oasis</h3>
                     <BreathingExercise />
                   </div>
                 </div>

                 <JournalSection />
                 <EmergencyResources />
              </div>
            </motion.div>
          )}

          {activeSection === 'chat' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="py-10"
            >
              <div className="text-center mb-10 max-w-2xl mx-auto">
                <h2 className="text-4xl font-display font-bold mb-4 italic">SoulSync Buddy is listening...</h2>
                <p className="text-slate-500">
                  Speak freely. Your conversation is secure and private.
                  I am here to support your mental wellbeing without judgment.
                </p>
              </div>
              <ChatCompanion />
            </motion.div>
          )}

          {activeSection === 'wellness' && (
            <motion.div 
              key="wellness"
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              className="py-10 space-y-20"
            >
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-5xl font-display font-bold mb-6">Support & Tools</h1>
                <p className="text-slate-500 text-lg">A focused view of our interactive wellness aids designed to help you recenter yourself whenever anxiety or stress background noise peaks.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="glass p-8 rounded-3xl">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-3"><Smile className="text-blue-500" /> Track & Reflect</h3>
                    <MoodTracker />
                 </div>
                 <div className="glass p-8 rounded-3xl">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-3"><Wind className="text-purple-500" /> Center Yourself</h3>
                    <BreathingExercise />
                 </div>
              </div>
              <Affirmations />
            </motion.div>
          )}

          {activeSection === 'journal' && (
            <motion.div 
              key="journal"
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 1.05 }}
              className="py-10"
            >
              <JournalSection />
            </motion.div>
          )}

          {activeSection === 'emergency' && (
            <motion.div 
              key="emergency"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="py-20"
            >
              <EmergencyResources />
              <div className="mt-20 glass p-10 rounded-[2rem] max-w-3xl mx-auto space-y-6">
                <h3 className="text-2xl font-bold font-display">Our Privacy Code</h3>
                <div className="space-y-4 text-slate-600 dark:text-slate-400 leading-relaxed">
                  <p>1. **No Data Mining:** We don't sell your data. We don't even have a database for your personal chats or journal entries — they stay on your device.</p>
                  <p>2. **Anonymity by Design:** You don't need to log in or provide an email to receive support.</p>
                  <p>3. **AI Boundaries:** SoulSync Buddy is powered by Gemini AI. While highly empathetic, it's a tool, not a doctor. We prioritize your physical safety above all else.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />

        <AnimatePresence>
          {!scrolledToTop && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="fixed bottom-8 right-8 w-12 h-12 glass shadow-lg shadow-indigo-600/10 rounded-full flex items-center justify-center text-indigo-400 z-50 hover:scale-110 active:scale-95 transition-all"
            >
              <ChevronUp size={24} />
            </motion.button>
          )}
        </AnimatePresence>
    </div>
  );
}
