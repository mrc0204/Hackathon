"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "How do I book a room at MQBoysPG?",
    answer: "Booking is simple! Scroll to the 'Rooms' section, choose your sharing occupancy, and click 'Book Bed'. Fill out the booking form with your preferred move-in date and duration. Our warden will reach out within 2-4 hours to confirm.",
  },
  {
    question: "Is the security deposit required, and is it refundable?",
    answer: "Yes, a security deposit equivalent to one month's rent is required at check-in. The deposit is fully refundable at check-out, provided a 30-day notice is given and there are no damages to the room assets.",
  },
  {
    question: "Are daily meals included in the monthly charges?",
    answer: "Yes, 3 fresh home-style meals (Breakfast, Lunch, and Dinner) along with hot tea are completely included in the monthly rent. We serve special premium menus on Sundays!",
  },
  {
    question: "What is the policy for visitors and late nights?",
    answer: "Parents and siblings are welcome in the lobby during visiting hours (9:00 AM - 8:00 PM). The main gate closes at 10:30 PM for safety. Extensions are granted for night shifts or late-night study routines with warden consent.",
  },
  {
    question: "Are there additional charges for electricity and laundry?",
    answer: "Washing machines, Wi-Fi, and daily housekeeping are 100% free. Room electricity is billed separately based on individual sub-meter readings so you only pay for what you actually use.",
  },
  {
    question: "What documents are required during check-in?",
    answer: "You will need to submit a government-issued ID copy (Aadhaar/PAN/Passport), a College ID or corporate Offer Letter, and two passport-sized photos. We handle the rest of the documentation.",
  },
];

export default function Faq() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (idx: number) => {
    setExpandedIndex(prev => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" className="py-24 bg-bg-main relative overflow-hidden">
      
      {/* Decorative Blob */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-80 h-80 rounded-full bg-primary-main/5 dark:bg-primary-main/2 blur-2xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-main/5 text-xs font-extrabold uppercase tracking-widest text-primary-main">
            <HelpCircle size={12} />
            Support
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-main text-base sm:text-lg leading-relaxed">
            Got questions about policies, check-in, or facilities? We have answers.
          </p>
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {FAQ_ITEMS.map((item, idx) => {
            const isExpanded = expandedIndex === idx;

            return (
              <div
                key={idx}
                className={`bg-card-main rounded-3xl border overflow-hidden transition-all duration-300 ${
                  isExpanded
                    ? "border-primary-main/40 shadow-[0_15px_30px_rgba(var(--primary-main),0.03)]"
                    : "border-border-main hover:border-slate-350"
                }`}
              >
                {/* Trigger Header */}
                <button
                  onClick={() => toggleExpand(idx)}
                  className="w-full flex items-center justify-between p-6 text-left font-bold text-text-main transition-colors focus:outline-none cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <HelpCircle size={18} className={`shrink-0 transition-colors ${isExpanded ? "text-primary-main" : "text-slate-400 group-hover:text-slate-600"}`} />
                    <span className="text-sm sm:text-base pr-4 font-poppins font-bold tracking-wide">{item.question}</span>
                  </div>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className={`shrink-0 transition-colors ${isExpanded ? "text-primary-main" : "text-slate-400"}`}
                  >
                    <ChevronDown size={18} />
                  </motion.div>
                </button>

                {/* Collapsible Panel */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 text-xs sm:text-sm text-muted-main leading-relaxed border-t border-border-main/50 pt-4 pl-14 font-sans font-medium">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
