import React from "react";
import { User, Sparkles } from "lucide-react";
import { CopilotMessage } from "./types";
import { CopilotAction } from "@/lib/copilot/types";

interface MessageBubbleProps {
  message: CopilotMessage;
  onConfirmAction?: (action: CopilotAction) => void;
  onCancelAction?: () => void;
}

export default function MessageBubble({ message, onConfirmAction, onCancelAction }: MessageBubbleProps) {
  const isAssistant = message.role === "assistant";
  
  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(date);
  };

  return (
    <div className={`flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200 ${
      isAssistant ? "justify-start" : "justify-end flex-row-reverse"
    }`}>
      {/* Avatar icon */}
      <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${
        isAssistant 
          ? "bg-gradient-to-tr from-primary-main to-secondary-main text-white" 
          : "bg-border-main text-muted-main"
      }`}>
        {isAssistant ? <Sparkles size={13} /> : <User size={13} />}
      </div>

      {/* Bubble block */}
      <div className="flex flex-col space-y-1.5 max-w-[80%]">
        <div className={`px-4 py-3 rounded-2xl text-xs leading-relaxed shadow-sm break-words whitespace-pre-wrap ${
          isAssistant 
            ? "bg-card-main border border-border-main text-text-main rounded-tl-sm" 
            : "bg-primary-main text-white rounded-tr-sm"
        }`}>
          {message.text}

          {/* Action Confirmation Panel */}
          {isAssistant && message.actions && message.actions.length > 0 && (
            <div className="flex gap-2 mt-3 pt-3 border-t border-border-main/50">
              <button
                onClick={() => onConfirmAction?.(message.actions![0])}
                className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider rounded-xl cursor-pointer transition-colors shadow-sm flex items-center gap-1"
              >
                Confirm Operation
              </button>
              <button
                onClick={() => onCancelAction?.()}
                className="px-3.5 py-2 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-900/50 text-muted-main border border-border-main text-[10px] font-extrabold uppercase tracking-wider rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
        <span className={`text-[9px] text-muted-main/70 font-semibold uppercase tracking-wider ${
          isAssistant ? "text-left" : "text-right"
        }`}>
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}
