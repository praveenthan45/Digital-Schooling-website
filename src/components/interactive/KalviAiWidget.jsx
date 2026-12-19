import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  Maximize2,
  Minimize2,
  Send,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { MarkdownMessageRenderer } from '@/components/interactive/MarkdownMessageRenderer';
import { kalviAiService } from '@/services/kalviAiService';
import kalviAiBotImg from '@/assets/images/kalvi-ai-bot.jpg';
import { cn } from '@/utils/cn';

const STORAGE_KEY = 'kalvi_ai_conversations_v1';

const SUGGESTION_POOL = [
  { topic: 'general', label: 'Explore Class 8?', prompt: 'What subjects are available for Class 8?' },
  { topic: 'admissions', label: 'How to apply?', prompt: 'How can I apply for admission?' },
  { topic: 'fees', label: 'Installment options?', prompt: 'Are installment payment options available?' },
  { topic: 'timings', label: 'Class timings?', prompt: 'What is the daily class schedule?' },
  { topic: 'timings', label: 'Class size?', prompt: 'How many students are in each classroom?' },
  { topic: 'timings', label: 'Doubt clearing?', prompt: 'How can students clarify their doubts?' },
  { topic: 'admissions', label: 'Required documents?', prompt: 'What documents are required for admission?' },
  { topic: 'admissions', label: 'Book free demo?', prompt: 'How can I book a free demo class?' },
  { topic: 'teachers', label: 'Live or recorded?', prompt: 'Are the classes live or recorded?' },
  { topic: 'teachers', label: 'Parent tracking?', prompt: "Can parents monitor their children's academic progress?" },
  { topic: 'curriculum', label: 'Class 12 streams?', prompt: 'What academic streams are available for Class 12?' },
  { topic: 'curriculum', label: 'How are exams held?', prompt: 'How are examinations conducted?' },
  { topic: 'facilities', label: 'Student dashboard?', prompt: 'Is there a student dashboard?' },
  { topic: 'fees', label: 'Scholarships available?', prompt: 'Do you provide scholarships?' },
  { topic: 'fees', label: 'Textbooks included?', prompt: 'Are textbooks included in the school fees?' },
  { topic: 'general', label: 'Why choose KalviNet?', prompt: 'What makes KalviNet Academy different from traditional schools?' },
  { topic: 'general', label: 'Rural students?', prompt: 'Is KalviNet Academy suitable for rural students?' },
  { topic: 'admissions', label: 'Mid-year admission?', prompt: 'Can I enroll my child in the middle of an academic year?' },
  { topic: 'admissions', label: 'Enroll vs Apply?', prompt: 'What is the difference between Apply Now and Enroll Now?' },
  { topic: 'curriculum', label: 'Class 11 CS?', prompt: 'Do you offer Computer Science for Class 11?' },
  { topic: 'facilities', label: 'Mobile phone OK?', prompt: 'Can students attend classes using a mobile phone?' },
  { topic: 'teachers', label: 'Who teaches here?', prompt: 'Who teaches at KalviNet Academy?' },
];

function getFollowUpSuggestions(messages) {
  const userMsgs = messages.filter((m) => m.role === 'user');
  const askedSet = new Set(userMsgs.map((m) => m.content.trim().toLowerCase()));
  const turn = userMsgs.length;

  const available = SUGGESTION_POOL.filter(
    (item) => !askedSet.has(item.prompt.trim().toLowerCase())
  );
  const pool = available.length >= 2 ? available : SUGGESTION_POOL;

  if (turn === 0) {
    return [pool[0], pool[1]];
  }

  const q = userMsgs[userMsgs.length - 1].content.toLowerCase();
  let preferredTopic = 'general';
  if (/(fee|fees|tuition|cost|price|inr|scholarship|emi|installment|kit|textbook)/.test(q)) {
    preferredTopic = 'fees';
  } else if (/(timing|schedule|hours|live|record|replay|miss|doubt|timetable)/.test(q)) {
    preferredTopic = 'timings';
  } else if (/(apply|enroll|admission|transfer|tc|emis|eligib|document|demo|mid-year)/.test(q)) {
    preferredTopic = 'admissions';
  } else if (/(teacher|faculty|educator|qualification|mentor|kavitha|aravind|karthik|priya)/.test(q)) {
    preferredTopic = 'teachers';
  } else if (/(curriculum|samacheer|syllabus|subject|stream|hsc|sslc|class 8|class 11|class 12|exam|homework)/.test(q)) {
    preferredTopic = 'curriculum';
  } else if (/(device|mobile|phone|laptop|internet|4g|dashboard|portal|parent|progress|attendance)/.test(q)) {
    preferredTopic = 'facilities';
  }

  const topicMatches = pool.filter((item) => item.topic === preferredTopic);
  const otherMatches = pool.filter((item) => item.topic !== preferredTopic);
  const ordered = [...topicMatches, ...otherMatches];

  const offset = (turn * 2) % ordered.length;
  const first = ordered[offset];
  const second = ordered[(offset + 1) % ordered.length];
  return [first, second];
}

const WELCOME_CONTENT =
  '**Vanakkam! Welcome to Kalvi AI.**\n\nI can help parents and students in **English, Tamil (தமிழ்), or Tanglish**:\n- **School Assistant:** Fees, LKG–Class 12 admissions, Samacheer Kalvi curriculum & regional schools\n- **Learning Assistant:** Maths formulas, Science explanations, and Class 6–12 Python coding help';

function createWelcomeMessage() {
  return {
    id: 'msg-welcome',
    role: 'assistant',
    detectedMode: 'auto',
    isWelcome: true,
    isSimulated: true,
    content: WELCOME_CONTENT,
    citations: [],
    feedback: null,
  };
}

function createConversation() {
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'New Conversation',
    updatedAt: new Date().toISOString(),
    messages: [createWelcomeMessage()],
  };
}

function createInitialConversations() {
  // Always start fresh on reopen and remove any previously persisted guest chat
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [createConversation()];
}

export function KalviAiWidget() {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [conversations, setConversations] = useState(() => createInitialConversations());
  const [activeConvId, setActiveConvId] = useState(() => conversations[0].id);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [typedWelcome, setTypedWelcome] = useState('');

  const abortRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const activeConv =
    conversations.find((c) => c.id === activeConvId) || conversations[0] || createConversation();
  const messages = activeConv.messages || [];

  // Clear legacy persisted chats on mount so closing/reopening the website always starts clean
  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Type out the welcome message smoothly when the chatbot opens
  useEffect(() => {
    if (!isOpen) return;
    if (prefersReducedMotion) {
      setTypedWelcome(WELCOME_CONTENT);
      return;
    }

    let i = 0;
    const step = 4;
    setTypedWelcome('');
    const timer = setInterval(() => {
      i += step;
      if (i >= WELCOME_CONTENT.length) {
        setTypedWelcome(WELCOME_CONTENT);
        clearInterval(timer);
      } else {
        setTypedWelcome(WELCOME_CONTENT.slice(0, i));
      }
    }, 18);

    return () => clearInterval(timer);
  }, [isOpen, activeConvId, prefersReducedMotion]);

  useEffect(() => {
    if (isOpen && (messages.length > 1 || isThinking)) {
      messagesEndRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [messages, isOpen, isThinking, prefersReducedMotion]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen) {
        if (isExpanded) {
          setIsExpanded(false);
        } else {
          setIsOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isExpanded]);

  const updateActiveConversation = (updater) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConv.id ? updater(c) : c))
    );
  };

  const handleClearChat = () => {
    abortRef.current?.abort();
    const fresh = createConversation();
    setConversations([fresh]);
    setActiveConvId(fresh.id);
    setInputValue('');
    setErrorState(null);
    setIsGenerating(false);
    setIsThinking(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleStopGeneration = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
    setIsThinking(false);
  };

  const sendQuery = async (promptText, { targetMode = 'auto', skipUserAppend = false, replaceMsgId = null } = {}) => {
    const trimmed = promptText.trim();
    if (!trimmed || isGenerating) return;

    setErrorState(null);
    setIsGenerating(true);
    setIsThinking(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const assistantMsgId = replaceMsgId || `msg-ai-${Date.now()}`;
    const userMsg = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const placeholderAssistant = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      detectedMode: targetMode === 'auto' ? 'school' : targetMode,
      citations: [],
      isSimulated: true,
      feedback: null,
      isStreaming: true,
    };

    updateActiveConversation((conv) => {
      const nextMsgs = skipUserAppend
        ? conv.messages.map((m) => (m.id === assistantMsgId ? placeholderAssistant : m))
        : [...conv.messages, userMsg, placeholderAssistant];
      const nextTitle =
        conv.title === 'New Conversation'
          ? trimmed.slice(0, 42) + (trimmed.length > 42 ? '…' : '')
          : conv.title;
      return {
        ...conv,
        title: nextTitle,
        updatedAt: new Date().toISOString(),
        messages: nextMsgs,
      };
    });

    if (!skipUserAppend) {
      setInputValue('');
    }

    try {
      await kalviAiService.streamChat({
        query: trimmed,
        mode: targetMode,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
        signal: controller.signal,
        onMeta: (meta) => {
          updateActiveConversation((conv) => ({
            ...conv,
            messages: conv.messages.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    detectedMode: meta.detectedMode,
                    citations: meta.citations,
                    isSimulated: meta.isSimulated,
                  }
                : m
            ),
          }));
        },
        onToken: (partial) => {
          setIsThinking(false);
          updateActiveConversation((conv) => ({
            ...conv,
            messages: conv.messages.map((m) =>
              m.id === assistantMsgId ? { ...m, content: partial } : m
            ),
          }));
        },
      });

      updateActiveConversation((conv) => ({
        ...conv,
        messages: conv.messages.map((m) =>
          m.id === assistantMsgId ? { ...m, isStreaming: false } : m
        ),
      }));
    } catch (err) {
      if (err?.name === 'AbortError') {
        updateActiveConversation((conv) => ({
          ...conv,
          messages: conv.messages.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: m.content
                    ? `${m.content}\n\n*[Generation stopped]*`
                    : '*[Generation stopped]*',
                  isStreaming: false,
                }
              : m
          ),
        }));
      } else {
        updateActiveConversation((conv) => ({
          ...conv,
          messages: conv.messages.filter((m) => m.id !== assistantMsgId),
        }));
        setErrorState({
          query: trimmed,
          message: err?.message || 'Unable to generate a response right now. Please try again.',
        });
      }
    } finally {
      setIsGenerating(false);
      setIsThinking(false);
      abortRef.current = null;
    }
  };

  const handleCopyMessage = async (msg) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleFeedback = (msgId, rating) => {
    updateActiveConversation((conv) => ({
      ...conv,
      messages: conv.messages.map((m) =>
        m.id === msgId ? { ...m, feedback: m.feedback === rating ? null : rating } : m
      ),
    }));
  };


  return (
    <>
      {/* Floating Bottom-Right Launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.94 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 1, y: [0, -8, 0], scale: 1 }
            }
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.2 }
                : {
                    opacity: { duration: 0.2 },
                    scale: { duration: 0.2 },
                    y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                  }
            }
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
            onClick={() => {
              setIsOpen(true);
              setTimeout(() => inputRef.current?.focus(), 100);
            }}
            aria-label="Open Kalvi AI Assistant"
            title="Kalvi AI"
            className="fixed bottom-5 right-5 z-50 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-primary/20 bg-white p-1 shadow-[0_14px_34px_-8px_rgba(25,67,145,0.55)] transition-colors hover:border-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {!prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-full bg-secondary/20 [animation-duration:2.8s]"
              />
            )}
            <img
              src={kalviAiBotImg}
              alt="Kalvi AI"
              className="h-full w-full rounded-full object-contain"
            />
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-white bg-accent"
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Drawer / Fullscreen Workspace */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Kalvi AI Assistant"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'fixed z-50 flex flex-col overflow-hidden border border-border bg-surface shadow-[var(--shadow-lg)]',
              isExpanded
                ? 'inset-3 rounded-2xl sm:inset-6 sm:rounded-3xl'
                : 'bottom-4 right-3 left-3 h-[min(84vh,650px)] rounded-2xl sm:left-auto sm:right-5 sm:bottom-5 sm:w-[430px] sm:rounded-3xl'
            )}
          >
            {/* Branded Chatbot Header */}
            <header className="flex shrink-0 items-center justify-between gap-1.5 border-b border-border bg-primary px-3 py-2.5 text-white sm:gap-2 sm:px-4 sm:py-3">
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-xs sm:h-11 sm:w-11">
                  <img
                    src={kalviAiBotImg}
                    alt="Kalvi AI"
                    className="h-full w-full rounded-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="shrink-0 whitespace-nowrap font-display text-sm font-extrabold tracking-tight text-white">
                      Kalvi AI
                    </h2>
                  </div>
                  <p className="truncate text-[10px] text-sky-100 sm:text-[11px]">
                    School &amp; Study
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={handleClearChat}
                  aria-label="Clear chat"
                  title="Clear Chat"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-sky-100 transition-colors hover:bg-white/15 hover:text-white sm:h-8 sm:w-8"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpanded((e) => !e)}
                  aria-label={isExpanded ? 'Exit full screen' : 'Expand to full screen'}
                  title={isExpanded ? 'Exit Full Screen' : 'Full Screen'}
                  className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sky-100 transition-colors hover:bg-white/15 hover:text-white sm:flex"
                >
                  {isExpanded ? (
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false);
                    setIsOpen(false);
                  }}
                  aria-label="Close Kalvi AI"
                  title="Close"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-sky-100 transition-colors hover:bg-white/15 hover:text-white sm:h-8 sm:w-8"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Body: Chat Thread */}
            <div className="relative flex min-h-0 flex-1 overflow-hidden bg-background">
              {/* Messages Scroll Area */}
              <div
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                aria-label="Conversation messages"
                className={cn(
                  'min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-3.5',
                  messages.length <= 1 && !isThinking ? 'space-y-3' : 'space-y-4'
                )}
              >
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <motion.div
                      key={msg.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className={cn(
                        'flex w-full min-w-0 flex-col gap-1.5',
                        isUser ? 'items-end' : 'items-start'
                      )}
                    >
                      <div
                        className={cn(
                          'min-w-0 max-w-[92%] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3',
                          isUser
                            ? 'bg-primary text-sm text-white shadow-xs'
                            : 'w-full border border-border bg-surface text-foreground shadow-[var(--shadow-xs)]'
                        )}
                      >
                        {!isUser && !msg.isWelcome && (
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                              {msg.detectedMode === 'learning' ? (
                                <>
                                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                                  Learning Assistant
                                </>
                              ) : (
                                <>
                                  <GraduationCap className="h-3 w-3" aria-hidden="true" />
                                  School Assistant
                                </>
                              )}
                            </span>
                          </div>
                        )}

                        {isUser ? (
                          <p className="whitespace-pre-wrap text-[13px] leading-relaxed">
                            {msg.content}
                          </p>
                        ) : (
                          <>
                            {msg.content ? (
                              <MarkdownMessageRenderer
                                content={msg.isWelcome ? typedWelcome || ' ' : msg.content}
                              />
                            ) : (
                              <div className="flex items-center gap-2 py-1 text-xs text-muted-foreground">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
                                <span>Kalvi AI is preparing your response…</span>
                              </div>
                            )}
                            {msg.isStreaming && msg.content && (
                              <span
                                aria-hidden="true"
                                className="ml-1 inline-block h-3.5 w-1.5 animate-pulse rounded-xs bg-secondary align-middle"
                              />
                            )}
                          </>
                        )}

                        {/* RAG Source Citation Cards */}
                        {!isUser && msg.citations?.length > 0 && !msg.isStreaming && (
                          <div className="mt-3 min-w-0 space-y-1.5 border-t border-border/80 pt-2.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              Verified School Sources
                            </p>
                            <div className="grid min-w-0 grid-cols-1 gap-1.5 sm:grid-cols-2">
                              {msg.citations.map((cit) => (
                                <Link
                                  key={cit.id}
                                  to={cit.route}
                                  onClick={() => isExpanded && setIsExpanded(false)}
                                  className="group flex min-w-0 w-full items-center justify-between gap-2 overflow-hidden rounded-xl border border-border bg-background px-3 py-2 text-xs transition-colors hover:border-secondary hover:bg-secondary-soft/40"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold text-primary group-hover:text-secondary">
                                      {cit.routeLabel}
                                    </p>
                                    <p className="truncate text-[10px] text-muted-foreground">
                                      {cit.title}
                                    </p>
                                  </div>
                                  <ExternalLink
                                    className="h-3.5 w-3.5 shrink-0 text-secondary"
                                    aria-hidden="true"
                                  />
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Assistant Action Bar (Copy, Thumbs Up/Down) */}
                        {!isUser && !msg.isWelcome && !msg.isStreaming && msg.content && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(msg)}
                                aria-label="Copy response"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-muted hover:text-foreground"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-success" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    Copy
                                  </>
                                )}
                              </button>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleFeedback(msg.id, 'up')}
                                aria-label="Helpful response"
                                aria-pressed={msg.feedback === 'up'}
                                className={cn(
                                  'cursor-pointer rounded-md p-1.5 transition-colors',
                                  msg.feedback === 'up'
                                    ? 'bg-success-soft text-success'
                                    : 'hover:bg-muted hover:text-foreground'
                                )}
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFeedback(msg.id, 'down')}
                                aria-label="Unhelpful response"
                                aria-pressed={msg.feedback === 'down'}
                                className={cn(
                                  'cursor-pointer rounded-md p-1.5 transition-colors',
                                  msg.feedback === 'down'
                                    ? 'bg-destructive-soft text-destructive'
                                    : 'hover:bg-muted hover:text-foreground'
                                )}
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {/* Error Card with Retry */}
                {errorState && (
                  <div
                    role="alert"
                    className="flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive-soft p-3 text-xs text-foreground"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                      <span>{errorState.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => sendQuery(errorState.query, { skipUserAppend: true })}
                      className="shrink-0 cursor-pointer rounded-lg bg-white px-2.5 py-1 font-bold text-destructive shadow-2xs hover:bg-muted"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {!isGenerating && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {getFollowUpSuggestions(messages).map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => sendQuery(chip.prompt)}
                        className="cursor-pointer rounded-full border border-secondary/35 bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-secondary hover:bg-secondary/15"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Composer Input Area */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery(inputValue);
              }}
              className="shrink-0 border-t border-border bg-surface px-3 pt-2.5 pb-3"
            >
              <div className="flex items-end gap-2 rounded-full border border-border-strong bg-background py-1.5 pl-4 pr-1.5 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/15">
                <label htmlFor="kalvi-ai-input" className="sr-only">
                  Ask Kalvi AI in English, Tamil, or Tanglish
                </label>
                <textarea
                  ref={inputRef}
                  id="kalvi-ai-input"
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendQuery(inputValue);
                    }
                  }}
                  placeholder="Ask Kalvi AI..."
                  className="max-h-24 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-[13px] leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-sm"
                />
                {isGenerating ? (
                  <button
                    type="button"
                    onClick={handleStopGeneration}
                    aria-label="Stop generation"
                    title="Stop generating"
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-destructive px-3 text-xs font-bold text-white shadow-xs hover:opacity-90"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    aria-label="Send message"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-xs transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                AI can make mistakes. Verify important information.
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
