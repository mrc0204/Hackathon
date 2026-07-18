import React, { useEffect, useRef } from "react";
import { CopilotMessage } from "./types";
import MessageBubble from "./MessageBubble";
import WelcomeCard from "./WelcomeCard";
import QuickActions from "./QuickActions";
import TypingIndicator from "./TypingIndicator";
import SkeletonMessage from "./SkeletonMessage";

import { CopilotAction } from "@/lib/copilot/types";

interface ConversationProps {
  messages: CopilotMessage[];
  onSelectAction: (text: string) => void;
  onConfirmAction?: (messageId: string, action: CopilotAction) => void;
  onCancelAction?: (messageId: string) => void;
  isTyping?: boolean;
  isThinking?: boolean;
}

export default function Conversation({ 
  messages, 
  onSelectAction,
  onConfirmAction,
  onCancelAction,
  isTyping = false,
  isThinking = false
}: ConversationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Smooth scroll inside container only, keeping parent window static
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, isTyping, isThinking]);

  const isEmpty = messages.length === 0;

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto px-5 py-6 space-y-6 scrollbar-thin">
      {isEmpty ? (
        <div className="space-y-6 my-auto flex flex-col justify-center min-h-[60%]">
          <WelcomeCard />
          <QuickActions onSelectAction={onSelectAction} />
        </div>
      ) : (
        <div className="space-y-5">
          {messages.map((msg) => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              onConfirmAction={(act) => onConfirmAction?.(msg.id, act)}
              onCancelAction={() => onCancelAction?.(msg.id)}
            />
          ))}

          {/* Reusable loaders prepared for future integration */}
          {isThinking && <SkeletonMessage />}
          {isTyping && <TypingIndicator />}
        </div>
      )}
    </div>
  );
}
