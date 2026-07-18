"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Bot, User, Send, MessageSquare, AlertCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  isError?: boolean;
}

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      text: "Hello! I am your PGOS AI Assistant. How can I help you today? Feel free to ask me about room vacancies, today's meal schedule, visitor timings, contact details, or PG rules!"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    "Monday's Menu",
    "Available Rooms",
    "Facilities Offered",
    "Visitor Timings",
    "Contact Details"
  ];

  // Auto-scroll to the bottom when messages or loading state changes (scroll inside container only)
  useEffect(() => {
    if (chatContainerRef.current && (messages.length > 1 || loading)) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessage: Message = {
      id: "msg_" + Math.random().toString(36).substring(2, 9),
      role: "user",
      text: textToSend.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Build a simple history for context
      const chatHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.text,
          history: chatHistory
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to communicate with AI");
      }

      const botMessage: Message = {
        id: "msg_" + Math.random().toString(36).substring(2, 9),
        role: "model",
        text: data.response
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err: any) {
      const errorMessage: Message = {
        id: "msg_err_" + Math.random().toString(36).substring(2, 9),
        role: "model",
        text: err.message || "Something went wrong. Please check your internet connection and try again.",
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: "Hello! I am your PGOS AI Assistant. How can I help you today? Feel free to ask me about room vacancies, today's meal schedule, visitor timings, contact details, or PG rules!"
      }
    ]);
  };

  return (
    <section id="ai-assistant" className="py-24 bg-bg-main relative overflow-hidden scroll-mt-20">
      {/* Decorative background gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primary-main/5 dark:bg-primary-main/2 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[500px] h-[500px] rounded-full bg-secondary-main/5 dark:bg-secondary-main/2 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-main/5 text-xs font-extrabold uppercase tracking-widest text-accent-main">
            <Sparkles size={12} />
            Smart Assistant
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-poppins font-black tracking-tight text-text-main leading-[1.15]">
            Meet Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-main to-secondary-main">PG AI Assistant</span>
          </h2>
          <p className="text-sm sm:text-base text-muted-main leading-relaxed max-w-2xl mx-auto">
            Get accurate and direct answers about PGOS. Ask about room availability, meal menus, contact info, rules, and timings.
          </p>
        </div>

        {/* Chat UI Card Container */}
        <div className="max-w-4xl mx-auto bg-card-main border border-border-main rounded-[2.5rem] shadow-xl overflow-hidden flex flex-col h-[650px]">
          
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-border-main/50 bg-card-main/80 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary-main to-secondary-main flex items-center justify-center text-white shadow-md shadow-primary-main/15">
                <Bot size={20} />
              </div>
              <div>
                <h4 className="font-poppins font-bold text-sm text-text-main">AI Desk Bot</h4>
                <span className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Online System Assistant
                </span>
              </div>
            </div>
            <button
              onClick={handleResetChat}
              className="p-2 rounded-xl border border-border-main/60 hover:bg-bg-main text-muted-main hover:text-text-main transition-colors cursor-pointer"
              title="Reset Chat"
            >
              <RefreshCw size={14} />
            </button>
          </div>

          {/* Chat Stream Area */}
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-bg-main/10 flex flex-col">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isBot = msg.role === "model";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                    className={`flex items-start gap-3 max-w-[85%] ${
                      isBot ? "self-start" : "self-end flex-row-reverse"
                    }`}
                  >
                    {/* Avatar Bubble */}
                    <div
                      className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs shadow-sm ${
                        isBot
                          ? "bg-gradient-to-tr from-primary-main to-secondary-main text-white"
                          : "bg-bg-main border border-border-main text-muted-main"
                      }`}
                    >
                      {isBot ? <Bot size={14} /> : <User size={14} />}
                    </div>

                    {/* Message Bubble Text */}
                    <div
                      className={`px-4.5 py-3 rounded-2xl text-xs leading-relaxed font-sans font-medium ${
                        isBot
                          ? msg.isError
                            ? "bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-2"
                            : "bg-card-main border border-border-main/50 text-text-main shadow-sm"
                          : "bg-primary-main text-white shadow-md shadow-primary-main/10"
                      }`}
                    >
                      {msg.isError && <AlertCircle size={14} className="shrink-0" />}
                      <span className="whitespace-pre-line">{msg.text}</span>
                    </div>
                  </motion.div>
                );
              })}

              {/* Typing State Animation */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 self-start"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-main to-secondary-main text-white shrink-0 flex items-center justify-center shadow-sm">
                    <Bot size={14} />
                  </div>
                  <div className="px-4 py-3 bg-card-main border border-border-main/50 rounded-2xl flex items-center gap-1 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-main animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-main animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-main animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Suggested Questions Section */}
          {messages.length === 1 && (
            <div className="px-6 py-3 bg-bg-main/30 border-t border-border-main/40 flex flex-wrap gap-2 items-center justify-center">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-main mr-1 flex items-center gap-1.5">
                <MessageSquare size={12} /> Suggestion:
              </span>
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSendMessage(q)}
                  className="px-3 py-1.5 bg-card-main hover:bg-primary-main hover:text-white border border-border-main/60 hover:border-primary-main rounded-full text-[10px] font-bold transition-all duration-200 cursor-pointer shadow-sm"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Bottom Chat Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="p-5 border-t border-border-main/50 bg-card-main/80 backdrop-blur-md flex gap-3 items-center"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about PGOS (e.g. Is there any vacancy in double AC rooms?)..."
              className="flex-1 px-4.5 py-3.5 bg-bg-main border border-border-main rounded-2xl text-xs text-text-main focus:outline-none focus:ring-1 focus:ring-primary-main focus:border-primary-main font-semibold shadow-inner placeholder-muted-main/70"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white transition-all shadow-md cursor-pointer shrink-0 ${
                input.trim() && !loading
                  ? "bg-primary-main hover:bg-primary-hover shadow-primary-main/15"
                  : "bg-muted-main/20 border border-border-main text-muted-main cursor-not-allowed shadow-none"
              }`}
            >
              <Send size={15} />
            </button>
          </form>

        </div>
      </div>
    </section>
  );
}
