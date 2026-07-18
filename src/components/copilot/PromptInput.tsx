import React, { useState, useRef, useEffect } from "react";
import { Send, Mic, Paperclip } from "lucide-react";

interface PromptInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export default function PromptInput({ onSend, disabled = false }: PromptInputProps) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-adjust height up to 4 lines
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 120);
      textarea.style.height = `${newHeight}px`;
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setText("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isButtonDisabled = !text.trim() || disabled;

  return (
    <form 
      onSubmit={handleSubmit}
      className="p-4 border-t border-border-main/60 bg-card-main shrink-0 space-y-3 shadow-lg"
    >
      <div className="relative flex items-end gap-2 bg-bg-main border border-border-main rounded-2xl p-2 focus-within:ring-1 focus-within:ring-primary-main/60 transition-shadow">
        
        {/* Attachment Button */}
        <button
          type="button"
          disabled
          title="Attach File (Coming Soon)"
          aria-label="Attach File (Coming Soon)"
          className="p-2 rounded-xl text-muted-main/40 cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-900/50"
        >
          <Paperclip size={14} />
        </button>

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask PG Copilot..."
          disabled={disabled}
          rows={1}
          className="flex-1 max-h-[120px] py-2 px-1 bg-transparent text-text-main text-xs resize-none focus:outline-none placeholder-muted-main/60 leading-relaxed font-sans"
        />

        {/* Voice Button */}
        <button
          type="button"
          disabled
          title="Voice Input (Coming Soon)"
          aria-label="Voice Input (Coming Soon)"
          className="p-2 rounded-xl text-muted-main/40 cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-900/50"
        >
          <Mic size={14} />
        </button>

        {/* Send Button */}
        <button
          type="submit"
          disabled={isButtonDisabled}
          aria-label="Send message"
          className={`p-2 rounded-xl flex items-center justify-center transition-all ${
            isButtonDisabled
              ? "text-muted-main/40 bg-transparent cursor-not-allowed"
              : "text-white bg-primary-main hover:bg-primary-hover shadow-md shadow-primary-main/10 hover:scale-105 cursor-pointer"
          }`}
        >
          <Send size={13} />
        </button>
      </div>

      <div className="flex items-center justify-between text-[9px] text-muted-main/65 px-1 font-semibold">
        <span>Press Enter to send</span>
        <span>Shift + Enter for new line</span>
      </div>
    </form>
  );
}
