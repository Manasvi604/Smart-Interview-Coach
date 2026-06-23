import VoiceRecorder from '../components/Interview/VoiceInput';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/api';

/* ─── icons ─── */
const Icon = {
  Mic: () => <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0014 0M12 21v-4" strokeLinecap="round"/></svg>,
  Stop: () => <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>,
  Send: () => <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  ChevronR: () => <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Clock: () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Flag: () => <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 22V4M4 4h13l-2.5 4L17 12H4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Bot: () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="3"/><circle cx="9" cy="14" r="1.2" fill="currentColor"/><circle cx="15" cy="14" r="1.2" fill="currentColor"/><path d="M12 8V4M8 4h8" strokeLinecap="round"/></svg>,
  User: () => <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>,
  Pulse: () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Warn: () => <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.7 3.86a2 2 0 00-3.4 0z" strokeLinecap="round" strokeLinejoin="round"/></svg>,
};

/* ─── question bank, grouped by interview type ─── */
const QUESTION_BANKS = {
  general: [
    "Tell me a bit about yourself and what brought you here today.",
    "Walk me through one of your projects you're most proud of.",
    "What's a challenge you faced recently, and how did you handle it?",
    "Why are you interested in this particular role?",
    "Where do you see yourself professionally in three years?",
    "What would your previous manager or teammates say about working with you?",
    "Describe a time you had to learn something quickly.",
    "What questions do you have for us?",
  ],
  technical: [
    "Can you walk me through how you'd approach designing a scalable system?",
    "Tell me about a technically challenging bug you solved recently.",
    "How do you decide between different architectural approaches for a feature?",
    "Explain a technical concept from your field as if I'm not an engineer.",
    "How do you approach code reviews — both giving and receiving?",
    "Tell me about a project where you had to make a significant trade-off.",
    "How do you keep your technical skills up to date?",
  ],
  behavioral: [
    "Tell me about a time you disagreed with a teammate. How did you resolve it?",
    "Describe a situation where you had to manage competing priorities.",
    "Tell me about a time you failed at something. What did you learn?",
    "Give an example of when you went above and beyond for a project.",
    "Describe a time you had to give difficult feedback to someone.",
    "Tell me about a time you had to adapt to a major change at short notice.",
  ],
  leadership: [
    "Tell me about a time you led a team through a difficult project.",
    "How do you handle underperformance on your team?",
    "Describe your approach to delegating work.",
    "Tell me about a tough decision you made as a leader.",
    "How do you keep a team motivated during a stressful period?",
    "Describe how you've mentored someone on your team.",
  ],
};

const TYPE_LABELS = {
  general: 'General interview',
  technical: 'Technical round',
  behavioral: 'Behavioral',
  leadership: 'Leadership',
};

/* ─── timer formatting ─── */
const formatTime = (totalSeconds) => {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

/* ─── chat bubble ─── */
const ChatBubble = ({ role, text, timestamp }) => {
  const isAI = role === 'ai';
  return (
    <div className={`flex gap-3 ${isAI ? '' : 'flex-row-reverse'} animate-fade-up`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5
          ${isAI ? 'bg-brand-100 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300' : 'bg-surface-200 dark:bg-surface-800 text-[var(--text-secondary)]'}`}
      >
        {isAI ? <Icon.Bot /> : <Icon.User />}
      </div>
      <div className={`max-w-[78%] ${isAI ? '' : 'text-right'}`}>
        <div
          className={`inline-block px-4 py-2.5 rounded-2xl text-sm leading-relaxed text-left
            ${isAI
              ? 'bg-surface-50 dark:bg-surface-800 text-[var(--text-primary)] rounded-tl-sm'
              : 'bg-brand-500 text-white rounded-tr-sm'}`}
        >
          {text}
        </div>
        {timestamp && (
          <p className="text-[11px] text-[var(--text-tertiary)] mt-1 px-1">{timestamp}</p>
        )}
      </div>
    </div>
  );
};

/* ─── typing indicator ─── */
const TypingIndicator = () => (
  <div className="flex gap-3 animate-fade-up">
    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300 flex items-center justify-center flex-shrink-0">
      <Icon.Bot />
    </div>
    <div className="bg-surface-50 dark:bg-surface-800 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-[var(--text-tertiary)] animate-pulse-slow"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  </div>
);

/* ═══════════════════════════════════════════════ MAIN PAGE ═══ */
export default function InterviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const interviewType = searchParams.get('type') || 'general';
  const questions = QUESTION_BANKS[interviewType] || QUESTION_BANKS.general;

  const [questionIndex, setQuestionIndex] = useState(0);
  const [messages, setMessages] = useState([]);
  const [answer, setAnswer] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showEndModal, setShowEndModal] = useState(false);
  const [ending, setEnding] = useState(false);
  const [micError, setMicError] = useState('');

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const sessionTimerRef = useRef(null);
  const startedAtRef = useRef(Date.now());

  const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  /* ── overall session timer ── */
  useEffect(() => {
    sessionTimerRef.current = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => clearInterval(sessionTimerRef.current);
  }, []);

  /* ── seed first AI question ── */
  useEffect(() => {
    setIsTyping(true);
    const t = setTimeout(() => {
      setMessages([{ role: 'ai', text: questions[0], timestamp: now() }]);
      setIsTyping(false);
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── auto-scroll ── */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  /* ── auto-grow textarea ── */
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [answer]);

  /* ── voice recording via Web Speech API ── */
  const startRecording = useCallback(() => {
    setMicError('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicError('Voice input is not supported in this browser. Try Chrome, or type your answer.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalTranscript = answer ? answer + ' ' : '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += transcript + ' ';
        else interim += transcript;
      }
      setAnswer(finalTranscript + interim);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setMicError('Microphone access was denied. Please allow microphone access and try again.');
      } else if (event.error !== 'no-speech') {
        setMicError('Voice recognition hit a snag. You can keep typing instead.');
      }
      stopRecording();
    };

    recognition.onend = () => {
      setIsRecording(false);
      clearInterval(recordingTimerRef.current);
    };

    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
    setRecordingSeconds(0);
    recordingTimerRef.current = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answer]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    clearInterval(recordingTimerRef.current);
    setIsRecording(false);
  }, []);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    clearInterval(recordingTimerRef.current);
    clearInterval(sessionTimerRef.current);
  }, []);

  /* ── submit current answer, advance to next question ── */
  const submitAnswer = useCallback(() => {
    if (!answer.trim() || isTyping) return;
    if (isRecording) stopRecording();

    const userMsg = { role: 'user', text: answer.trim(), timestamp: now() };
    setMessages((prev) => [...prev, userMsg]);
    setAnswer('');

    const isLast = questionIndex >= questions.length - 1;

    setIsTyping(true);
    setTimeout(() => {
      if (isLast) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'ai',
            text: "That wraps up all the questions for this session — nice work! Tap \"End interview\" whenever you're ready to see your performance report.",
            timestamp: now(),
          },
        ]);
      } else {
        const nextIndex = questionIndex + 1;
        setQuestionIndex(nextIndex);
        setMessages((prev) => [...prev, { role: 'ai', text: questions[nextIndex], timestamp: now() }]);
      }
      setIsTyping(false);
    }, 900 + Math.random() * 500);
  }, [answer, isTyping, isRecording, questionIndex, questions, stopRecording]);

  /* ── skip to next question without answering ── */
  const skipQuestion = useCallback(() => {
    if (isTyping || questionIndex >= questions.length - 1) return;
    if (isRecording) stopRecording();
    setAnswer('');
    const nextIndex = questionIndex + 1;
    setIsTyping(true);
    setTimeout(() => {
      setQuestionIndex(nextIndex);
      setMessages((prev) => [...prev, { role: 'ai', text: questions[nextIndex], timestamp: now() }]);
      setIsTyping(false);
    }, 500);
  }, [isTyping, isRecording, questionIndex, questions, stopRecording]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitAnswer();
    }
  };

  /* ── end interview ── */
  const confirmEndInterview = async () => {
    setEnding(true);
    try {
      const { data } = await api.post('/interview/finish', {
        type: interviewType,
        transcript: messages,
        durationSeconds: elapsedSeconds,
      });
      navigate(`/analysis/${data?.data?.interviewId || 'latest'}`);
    } catch {
      navigate('/analysis/latest');
    }
  };

  const answeredCount = messages.filter((m) => m.role === 'user').length;
  const progressPct = Math.min((answeredCount / questions.length) * 100, 100);

  return (
    <div className="min-h-screen flex flex-col bg-mesh">
      {/* ── Header ── */}
      <header className="sticky top-0 z-20 border-b border-[var(--surface-border)] bg-[var(--surface-base)]/90 backdrop-blur-xl">
        <div className="container-app py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-400 flex items-center justify-center flex-shrink-0">
              <Icon.Bot />
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-[var(--text-primary)] truncate">
                {TYPE_LABELS[interviewType] || 'Mock interview'}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                Question {Math.min(questionIndex + 1, questions.length)} of {questions.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-100 dark:bg-surface-800 text-xs font-semibold text-[var(--text-secondary)]">
              <Icon.Clock /> {formatTime(elapsedSeconds)}
            </div>
            <button onClick={() => setShowEndModal(true)} className="btn-danger btn-sm">
              <Icon.Flag /> End interview
            </button>
          </div>
        </div>

        {/* progress bar */}
        <div className="h-1 bg-surface-100 dark:bg-surface-800">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-accent-emerald transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* ── Chat area ── */}
      <main className="flex-1 overflow-y-auto">
        <div className="container-narrow py-6 flex flex-col gap-5">
          {messages.map((m, i) => (
            <ChatBubble key={i} role={m.role} text={m.text} timestamp={m.timestamp} />
          ))}
          {isTyping && <TypingIndicator />}
          <div ref={chatEndRef} />
        </div>
      </main>

      {/* ── Input / answer area ── */}
      <footer className="border-t border-[var(--surface-border)] bg-[var(--surface-base)]/95 backdrop-blur-xl sticky bottom-0">
        <div className="container-narrow py-4">
          {micError && (
            <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs">
              <Icon.Warn /> {micError}
            </div>
          )}

          {isRecording && (
            <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse-slow" />
              Listening… {formatTime(recordingSeconds)}
            </div>
          )}

          <div className="card flex items-end gap-2 p-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your answer, or tap the mic to speak…"
              className="flex-1 resize-none bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] px-3 py-2.5 max-h-40"
            />

            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
              className={`flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0 transition-all duration-200 active:scale-95
                ${isRecording
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 animate-pulse-slow'
                  : 'bg-surface-100 dark:bg-surface-800 text-[var(--text-secondary)] hover:text-brand-500'}`}
            >
              {isRecording ? <Icon.Stop /> : <Icon.Mic />}
            </button>

            <button
              type="button"
              onClick={submitAnswer}
              disabled={!answer.trim() || isTyping}
              aria-label="Submit answer"
              className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0 bg-brand-500 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-400 transition-all duration-200 active:scale-95"
            >
              <Icon.Send />
            </button>
          </div>

          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-[var(--text-tertiary)] flex items-center gap-1.5">
              <Icon.Pulse /> Press Enter to send, Shift+Enter for a new line
            </p>
            <button
              type="button"
              onClick={skipQuestion}
              disabled={isTyping || questionIndex >= questions.length - 1}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-brand-500 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors"
            >
              Next question <Icon.ChevronR />
            </button>
          </div>
        </div>
      </footer>

      {/* ── End interview confirmation modal ── */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="card w-full max-w-sm p-6 animate-fade-up">
            <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center mb-4">
              <Icon.Flag />
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--text-primary)] mb-1">End this interview?</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              You've answered {answeredCount} of {questions.length} questions. We'll generate your performance
              report from what you've completed so far.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEndModal(false)}
                disabled={ending}
                className="btn-secondary flex-1 justify-center"
              >
                Keep practicing
              </button>
              <button onClick={confirmEndInterview} disabled={ending} className="btn-danger flex-1 justify-center">
                {ending ? 'Finishing…' : 'End interview'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}