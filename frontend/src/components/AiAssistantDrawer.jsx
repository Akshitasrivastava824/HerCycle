import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Brain,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  Copy,
  Check,
  ArrowRight,
  Sparkles,
  History,
  Trash2,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { aiApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STARTER_PROMPTS = [
  'When is my next period?',
  'Mera period 05-12-2026 ko start hua',
  'Aaj mujhe mild cramps hain',
];

function FormattedText({ text }) {
  const lines = String(text || '').split('\n');
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i}>
            {parts.map((part, idx) =>
              part.startsWith('**') && part.endsWith('**') ? (
                <strong key={idx} className="font-bold">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <span key={idx}>{part}</span>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export default function AiAssistantDrawer({ open, setOpen }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const storageKey = `hercycle_ai_sessions_${user?.id || 'guest'}`;

  const [language, setLanguage] = useState('Auto');
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [voiceChatMode, setVoiceChatMode] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('idle'); // 'idle' | 'listening' | 'speaking'
  const [voiceNotice, setVoiceNotice] = useState('');
  const [panelWidth, setPanelWidth] = useState(() => {
    const saved = Number(localStorage.getItem('hercycle_ai_width'));
    return saved >= 320 && saved <= 760 ? saved : 410;
  });
  const [isResizing, setIsResizing] = useState(false);
  const [fullControl, setFullControl] = useState(() => localStorage.getItem('hercycle_ai_full_control') === 'true');
  const [showHistory, setShowHistory] = useState(false);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeSessionId, setActiveSessionId] = useState(() => `chat-${Date.now()}`);
  const [messages, setMessages] = useState([]);

  const endRef = useRef(null);
  const recognitionRef = useRef(null);
  const voiceModeRef = useRef(false);

  // Reload user-specific chat history if user changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setSessions(saved ? JSON.parse(saved) : []);
    } catch {
      setSessions([]);
    }
    setActiveSessionId(`chat-${Date.now()}`);
    setMessages([]);
  }, [storageKey]);

  // Persist current chat into user's sessions list whenever messages update
  useEffect(() => {
    const hasUserMessage = messages.some((m) => m.role === 'user');
    if (hasUserMessage) {
      const firstUserMsg = messages.find((m) => m.role === 'user')?.text || 'New Chat';
      const title = firstUserMsg.length > 42 ? firstUserMsg.slice(0, 42) + '...' : firstUserMsg;

      setSessions((prev) => {
        const filtered = prev.filter((s) => s.id !== activeSessionId);
        const updated = [
          {
            id: activeSessionId,
            title,
            updatedAt: new Date().toISOString(),
            messages: messages.slice(-40),
          },
          ...filtered,
        ].slice(0, 25);
        try {
          localStorage.setItem(storageKey, JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors
        }
        return updated;
      });
    }

    if (open && !showHistory) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeSessionId, open, showHistory, storageKey]);

  useEffect(() => {
    localStorage.setItem('hercycle_ai_full_control', String(fullControl));
  }, [fullControl]);

  // Drag-to-resize (pull / push) left edge of AI panel like Antigravity IDE
  const startResizing = (e) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent) => {
      const nextWidth = Math.min(760, Math.max(320, window.innerWidth - moveEvent.clientX));
      setPanelWidth(nextWidth);
    };

    const onMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  useEffect(() => {
    localStorage.setItem('hercycle_ai_width', String(panelWidth));
  }, [panelWidth]);

  // Listen for "Ask AI about this" events
  useEffect(() => {
    const handler = (e) => {
      setOpen(true);
      setShowHistory(false);
      if (e.detail?.prompt) {
        sendMessage(e.detail.prompt);
      }
    };
    window.addEventListener('hercycle:open-ai', handler);
    return () => window.removeEventListener('hercycle:open-ai', handler);
  });

  const playChime = (type) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'start' ? 520 : 380, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(type === 'start' ? 740 : 260, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.19);
    } catch {
      // Ignore audio context restrictions
    }
  };

  const speakText = (rawText, langHint, onDone) => {
    if (!('speechSynthesis' in window)) {
      if (onDone) onDone();
      return;
    }
    window.speechSynthesis.cancel();
    const clean = String(rawText).replace(/\*\*/g, '').replace(/[*#]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    const wantsHindi = langHint === 'Hindi' || language === 'Hindi';
    utter.lang = wantsHindi ? 'hi-IN' : 'en-IN';

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const matched = voices.find((v) =>
        wantsHindi ? v.lang.toLowerCase().startsWith('hi') : v.lang.toLowerCase().startsWith('en-in') || v.lang.toLowerCase().startsWith('en')
      );
      if (matched) utter.voice = matched;
    }

    utter.rate = 1.02;
    setVoiceStatus('speaking');
    utter.onend = () => {
      setVoiceStatus('idle');
      if (onDone) onDone();
    };
    utter.onerror = () => {
      setVoiceStatus('idle');
      if (onDone) onDone();
    };
    window.speechSynthesis.speak(utter);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceStatus('idle');
  };

  const startListeningOnce = (continuousLoop = false) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceChatMode(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          text: 'Voice input is supported in Chrome or Edge browsers. Please type your message or open in Chrome/Edge.',
        },
      ]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'Hindi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setVoiceStatus('listening');
    };
    recognition.onend = () => {
      setListening(false);
      if (!voiceModeRef.current) setVoiceStatus('idle');
    };
    recognition.onerror = () => {
      setListening(false);
      setVoiceStatus('idle');
      if (continuousLoop) {
        voiceModeRef.current = false;
        setVoiceChatMode(false);
        setVoiceNotice('Voice Chat Stopped');
        setTimeout(() => setVoiceNotice(''), 2500);
      }
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput('');
      sendMessage(transcript, true, continuousLoop);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const stopVoiceChat = () => {
    voiceModeRef.current = false;
    setVoiceChatMode(false);
    setListening(false);
    setVoiceStatus('idle');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    stopSpeaking();
    playChime('stop');
    setVoiceNotice('Voice Chat Stopped');
    setTimeout(() => setVoiceNotice(''), 2500);
  };

  const toggleVoiceInput = () => {
    if (listening || voiceModeRef.current) {
      stopVoiceChat();
      return;
    }
    voiceModeRef.current = true;
    setVoiceChatMode(true);
    playChime('start');
    setVoiceNotice(
      language === 'Hindi'
        ? 'Voice Chat Start ho gayi hai — Hindi mein bolein!'
        : 'Voice Chat Started — Speak in English, Hindi, or Hinglish!'
    );
    setTimeout(() => setVoiceNotice(''), 3000);
    startListeningOnce(true);
  };

  const sendMessage = async (textOverride, fromVoice = false, continueVoiceLoop = false) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setShowHistory(false);
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const res = await aiApi.chat({
        message: text,
        language,
        currentRoute: location.pathname,
        fullControlEnabled: fullControl,
        history,
      });

      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.data.reply,
        detectedLanguage: res.data.detectedLanguage,
        suggestedRoute: res.data.suggestedRoute,
        suggestedActionLabel: res.data.suggestedActionLabel,
        actionExecuted: res.data.actionExecuted,
        suggestions: res.data.followUpSuggestions || [],
      };

      setMessages((prev) => [...prev, aiMsg]);
      // Speak ONLY during Voice Chat or if user explicitly enabled Speaker mode
      if (fromVoice || autoSpeak) {
        speakText(res.data.reply, res.data.detectedLanguage, () => {
          if (continueVoiceLoop && voiceModeRef.current) {
            setTimeout(() => {
              if (voiceModeRef.current) {
                startListeningOnce(true);
              }
            }, 250);
          }
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Sorry, I could not reach the HerCycle AI server right now. Please make sure the backend is running.',
        },
      ]);
      setVoiceChatMode(false);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    stopSpeaking();
    setShowHistory(false);
    setActiveSessionId(`chat-${Date.now()}`);
    setMessages([]);
  };

  const loadSession = (session) => {
    stopSpeaking();
    setActiveSessionId(session.id);
    setMessages(session.messages || []);
    setShowHistory(false);
  };

  const deleteSession = (e, sessionId) => {
    e.stopPropagation();
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return updated;
    });
    if (sessionId === activeSessionId) {
      startNewChat();
    }
  };

  const copyMessage = (id, text) => {
    navigator.clipboard.writeText(text.replace(/\*\*/g, ''));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <>
      {/* Floating Brain Button at Bottom-Right */}
      {!open && (
        <motion.button
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen(true)}
          title="Open HerCycle AI Assistant"
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl hercycle-gradient text-white shadow-2xl flex items-center justify-center border-2 border-white/60"
        >
          <Brain className="w-7 h-7" />
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white animate-pulse" />
        </motion.button>
      )}

      {/* Right-Side Docked Split-Pane AI Panel (Resizable by dragging left edge) */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: panelWidth, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={isResizing ? { duration: 0 } : { duration: 0.25, ease: 'easeInOut' }}
            style={{ width: panelWidth }}
            className="fixed lg:sticky top-0 right-0 z-50 lg:z-20 h-screen max-w-full shrink-0 bg-white/95 backdrop-blur-2xl border-l border-lavender-200 shadow-2xl lg:shadow-soft flex flex-col overflow-hidden"
          >
            {/* Draggable Left Resize Handle (Pull / Push) */}
            <div
              onMouseDown={startResizing}
              title="Drag left or right to resize AI panel"
              className="hidden lg:flex items-center justify-center absolute left-0 top-0 bottom-0 w-2 cursor-col-resize z-30 group hover:bg-lavender-400/25 active:bg-lavender-500/35 transition-colors"
            >
              <span className="w-1 h-10 rounded-full bg-lavender-300 group-hover:bg-lavender-600 transition-colors" />
            </div>
            {/* Header */}
            <div className="p-4 border-b border-lavender-100 hercycle-gradient text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold leading-tight flex items-center gap-1.5">
                    <span>HerCycle AI</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  </h2>
                  <p className="text-[11px] text-white/80">English · हिंदी · Hinglish · Voice</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowHistory((h) => !h)}
                  title="Chat History"
                  className={`p-2 rounded-lg transition ${showHistory ? 'bg-white text-lavender-900' : 'bg-white/15 hover:bg-white/25'}`}
                >
                  <History className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    const next = !autoSpeak;
                    setAutoSpeak(next);
                    if (!next) stopSpeaking();
                  }}
                  title={autoSpeak ? 'Mute AI voice' : 'Auto-speak AI replies'}
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition"
                >
                  {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  onClick={startNewChat}
                  title="New Chat (Save current & start fresh)"
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    stopSpeaking();
                    setOpen(false);
                  }}
                  title="Close AI Panel"
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Language Selector */}
            <div className="px-4 py-2 bg-lavender-50/70 border-b border-lavender-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {['Auto', 'English', 'Hinglish', 'Hindi'].map((langOpt) => (
                  <button
                    key={langOpt}
                    onClick={() => setLanguage(langOpt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      language === langOpt
                        ? 'bg-lavender-700 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-lavender-100'
                    }`}
                  >
                    {langOpt === 'Hindi' ? 'हिंदी' : langOpt}
                  </button>
                ))}
              </div>
              <span className="text-[10px] font-semibold text-slate-400">
                {messages.length === 0 ? 'New Chat' : `${messages.length} msgs`}
              </span>
            </div>

            {/* Full AI Control Permission Toggle */}
            <div className="px-4 py-2.5 bg-white border-b border-lavender-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`p-1.5 rounded-lg ${fullControl ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 leading-none">Full AI Control</p>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">
                    {fullControl ? 'AI can auto-fill & save your records' : 'Allow AI to auto-save records from chat'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFullControl((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  fullControl ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
                aria-label="Toggle Full AI Control"
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                    fullControl ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Body: Either Chat History View OR Active Conversation */}
            {showHistory ? (
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Your Saved AI Chats ({sessions.length})
                  </h3>
                  <button
                    onClick={startNewChat}
                    className="text-xs font-bold text-lavender-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Chat</span>
                  </button>
                </div>

                {sessions.length === 0 ? (
                  <p className="text-xs text-slate-500 py-10 text-center">
                    No saved chat history yet. Start chatting and click <strong>+</strong> anytime to start a new thread!
                  </p>
                ) : (
                  sessions.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => loadSession(s)}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between gap-2 ${
                        s.id === activeSessionId
                          ? 'bg-lavender-50 border-lavender-300'
                          : 'bg-white border-lavender-100 hover:bg-lavender-50/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{s.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {new Date(s.updatedAt).toLocaleString()} · {s.messages?.length || 0} messages
                        </p>
                      </div>
                      <button
                        onClick={(e) => deleteSession(e, s.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                        title="Delete chat"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col">
                {messages.length === 0 && (
                  <div className="my-auto py-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl hercycle-gradient text-white flex items-center justify-center mx-auto shadow-glow">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-lavender-900">How can I help you today?</h3>
                      <p className="text-xs text-slate-500 mt-1 px-4">
                        Ask in English, Hindi, or Hinglish—or tap the Mic to speak!
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-1.5 px-2">
                      {STARTER_PROMPTS.map((s) => (
                        <button
                          key={s}
                          onClick={() => sendMessage(s)}
                          className="px-3 py-1.5 rounded-xl bg-lavender-50 border border-lavender-200 hover:bg-lavender-100 text-[11px] font-semibold text-lavender-900 transition"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={toggleVoiceInput}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl hercycle-gradient text-white text-xs font-bold shadow-sm hover:opacity-95 transition"
                      >
                        <Mic className="w-4 h-4" />
                        <span>Start Voice Chat (English / हिंदी)</span>
                      </button>
                    </div>
                  </div>
                )}

                {messages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                        m.role === 'user'
                          ? 'hercycle-gradient text-white rounded-br-sm shadow-sm'
                          : 'bg-lavender-50/90 border border-lavender-100 text-slate-800 rounded-bl-sm'
                      }`}
                    >
                      {m.actionExecuted && (
                        <div className="mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Auto-Saved to Database</span>
                        </div>
                      )}

                      <FormattedText text={m.text} />

                      {m.role === 'assistant' && m.suggestedRoute && (
                        <button
                          onClick={() => navigate(m.suggestedRoute)}
                          className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-lavender-200 text-lavender-900 text-xs font-bold hover:bg-lavender-100 transition"
                        >
                          <span>{m.suggestedActionLabel || 'Open Page'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {m.role === 'assistant' && (
                      <div className="flex items-center gap-2 mt-1 px-1">
                        <button
                          onClick={() => speakText(m.text, m.detectedLanguage)}
                          className="text-[11px] text-slate-400 hover:text-lavender-700 inline-flex items-center gap-1"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Listen</span>
                        </button>
                        <button
                          onClick={() => copyMessage(m.id, m.text)}
                          className="text-[11px] text-slate-400 hover:text-lavender-700 inline-flex items-center gap-1"
                        >
                          {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === m.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    )}

                    {m.role === 'assistant' && m.suggestions?.length > 0 && m.id === messages[messages.length - 1]?.id && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {m.suggestions.map((s, idx) => (
                          <button
                            key={idx}
                            onClick={() => sendMessage(s)}
                            className="px-2.5 py-1.5 rounded-xl bg-white border border-lavender-200 hover:bg-lavender-50 text-[11px] font-semibold text-lavender-900 transition text-left"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 bg-lavender-50 px-3.5 py-2.5 rounded-2xl w-fit">
                    <span className="w-2 h-2 rounded-full bg-lavender-600 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-lavender-500 animate-bounce [animation-delay:0.15s]" />
                    <span className="w-2 h-2 rounded-full bg-blush-500 animate-bounce [animation-delay:0.3s]" />
                    <span className="ml-1 font-medium">Thinking...</span>
                  </div>
                )}
                <div ref={endRef} />
              </div>
            )}

            {/* Live Voice Chat Status Banner */}
            {(voiceChatMode || voiceNotice) && (
              <div
                className={`px-4 py-2 border-t flex items-center justify-between gap-2 text-xs font-bold ${
                  voiceChatMode
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {voiceChatMode ? (
                    <>
                      <span className="flex items-end gap-0.5 h-3.5 shrink-0">
                        <span className="w-1 h-2 bg-rose-500 rounded-full animate-bounce" />
                        <span className="w-1 h-3.5 bg-rose-600 rounded-full animate-bounce [animation-delay:0.15s]" />
                        <span className="w-1 h-2.5 bg-rose-500 rounded-full animate-bounce [animation-delay:0.3s]" />
                      </span>
                      <span className="truncate">
                        {voiceStatus === 'speaking'
                          ? 'AI Speaking...'
                          : listening
                          ? `Listening (${language === 'Hindi' ? 'हिंदी' : 'English / Hinglish'})...`
                          : voiceNotice || 'Voice Chat Active'}
                      </span>
                    </>
                  ) : (
                    <span>{voiceNotice}</span>
                  )}
                </div>

                {voiceChatMode && (
                  <button
                    type="button"
                    onClick={stopVoiceChat}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 shrink-0"
                  >
                    Stop Voice
                  </button>
                )}
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3.5 border-t border-lavender-100 bg-white flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                title={listening ? 'Stop Voice Chat' : 'Start Hands-Free Voice Chat'}
                className={`p-2.5 rounded-xl border transition shrink-0 ${
                  listening || voiceChatMode
                    ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                    : 'bg-lavender-50 text-lavender-800 border-lavender-200 hover:bg-lavender-100'
                }`}
              >
                {listening || voiceChatMode ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  listening
                    ? 'Listening... speak now'
                    : fullControl
                    ? 'Tell AI to log period/symptoms or ask...'
                    : 'Ask in English, Hindi, or Hinglish...'
                }
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-lavender-200 text-sm focus:outline-none focus:ring-2 focus:ring-lavender-500/40"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl hercycle-gradient text-white shadow-sm disabled:opacity-50 shrink-0"
                title="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
