import React from "react";
import { Sparkles } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex gap-3 justify-start items-end animate-pulse">
      {/* Icon */}
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-main to-secondary-main text-white flex items-center justify-center shadow-sm shrink-0">
        <Sparkles size={13} className="animate-spin duration-3000" />
      </div>

      {/* Typing Bubble */}
      <div className="bg-card-main border border-border-main text-text-main rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-muted-main/60 animate-bounce delay-0" />
        <span className="w-2 h-2 rounded-full bg-muted-main/60 animate-bounce delay-150" />
        <span className="w-2 h-2 rounded-full bg-muted-main/60 animate-bounce delay-300" />
      </div>
    </div>
  );
}
