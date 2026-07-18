import React, { useState } from "react";
import { Sparkles, Brain } from "lucide-react";
import CopilotPanel from "./CopilotPanel";

export default function CopilotLauncher() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-[90] flex items-center justify-center">
        <button
          onClick={() => setIsOpen(!isOpen)}
          title="PG Copilot"
          aria-label="Toggle PG Copilot Panel"
          className="group relative flex items-center justify-center rounded-full bg-gradient-to-tr from-primary-main to-secondary-main text-white shadow-lg shadow-primary-main/25 cursor-pointer select-none transition-all duration-300 hover:scale-110 active:scale-95 hover:shadow-primary-main/35
            w-12 h-12 sm:w-13 sm:h-13 md:w-14 md:h-14"
        >
          {/* Subtle pulse background animation */}
          <span className="absolute inset-0 rounded-full bg-primary-main/30 animate-ping opacity-60 pointer-events-none duration-1500 scale-105" />

          {/* Sparkles / brain icon */}
          <Sparkles className="w-5 h-5 sm:w-5.5 sm:h-5.5 md:w-6 md:h-6 transition-transform duration-500 group-hover:rotate-12" />

          {/* Simple premium tooltip */}
          <span className="absolute -top-10 right-0 scale-0 origin-bottom transition-all duration-200 group-hover:scale-100 bg-slate-900/90 text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-xl shadow-md pointer-events-none shrink-0 whitespace-nowrap">
            PG Copilot
          </span>
        </button>
      </div>

      {/* Docked Assistant Panel */}
      {isOpen && (
        <CopilotPanel onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
