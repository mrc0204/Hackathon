import React from "react";
import { X, Sparkles } from "lucide-react";

interface CopilotHeaderProps {
  onClose: () => void;
}

export default function CopilotHeader({ onClose }: CopilotHeaderProps) {
  return (
    <div className="flex items-center justify-between p-5 border-b border-border-main/60 bg-card-main shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-primary-main to-secondary-main flex items-center justify-center text-white shadow-md shadow-primary-main/20">
          <Sparkles size={16} className="animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-poppins font-black text-sm tracking-tight text-text-main">
              PG Copilot
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 border border-emerald-100 dark:border-emerald-900/50">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
              Ready
            </span>
          </div>
          <p className="text-[10px] text-muted-main uppercase font-bold tracking-wider">
            AI Operations Assistant
          </p>
        </div>
      </div>

      <button
        onClick={onClose}
        aria-label="Close Copilot Panel"
        className="p-1.5 rounded-xl border border-border-main/50 hover:bg-bg-main text-muted-main hover:text-text-main transition-colors cursor-pointer"
      >
        <X size={16} />
      </button>
    </div>
  );
}
