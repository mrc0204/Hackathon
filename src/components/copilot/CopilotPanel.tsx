import React, { useState } from "react";
import CopilotHeader from "./CopilotHeader";
import Conversation from "./Conversation";
import PromptInput from "./PromptInput";
import { CopilotMessage } from "./types";
import { CopilotAction } from "@/lib/copilot/types";

interface CopilotPanelProps {
  onClose: () => void;
}

export default function CopilotPanel({ onClose }: CopilotPanelProps) {
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const getSessionToken = (): string | null => {
    if (typeof window === "undefined") return null;

    // Check sessionStorage first (some Supabase setups use this)
    const ssKeys = Object.keys(sessionStorage);
    const ssKey = ssKeys.find(k => k.startsWith("sb-") && k.endsWith("-auth-token"));
    if (ssKey) {
      try {
        const parsed = JSON.parse(sessionStorage.getItem(ssKey) || "");
        if (parsed?.access_token) return parsed.access_token;
      } catch (e) {}
    }

    // Fallback: check localStorage (Supabase default storage)
    const lsKeys = Object.keys(localStorage);
    const lsKey = lsKeys.find(k => k.startsWith("sb-") && k.endsWith("-auth-token"));
    if (lsKey) {
      try {
        const parsed = JSON.parse(localStorage.getItem(lsKey) || "");
        if (parsed?.access_token) return parsed.access_token;
      } catch (e) {}
    }

    return null;
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: CopilotMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: "user",
      text,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);

    const assistantMsgId = Math.random().toString(36).substring(2, 9);
    let assistantText = "";

    try {
      const token = getSessionToken();
      const headers: any = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const history = messages.map((m) => ({ role: m.role, content: m.text }));

      const response = await fetch("/api/copilot/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({ message: text, history })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      setIsThinking(false);
      setIsTyping(true);

      let buffer = "";
      let finalData: any = null;

      // Add placeholder bubble
      const initialAssistantMsg: CopilotMessage = {
        id: assistantMsgId,
        role: "assistant",
        text: "",
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, initialAssistantMsg]);

      while (reader) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine) continue;

          try {
            const parsed = JSON.parse(cleanLine);
            if (parsed.done) {
              finalData = parsed.data;
            } else if (parsed.text) {
              assistantText += parsed.text;
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMsgId ? { ...msg, text: assistantText } : msg
                )
              );
            }
          } catch (e) {
            console.error("Failed to parse stream line:", e);
          }
        }
      }

      setIsTyping(false);

      if (finalData) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  text: finalData.response || assistantText,
                  actions: finalData.actions || []
                }
              : msg
          )
        );
      }
    } catch (err: any) {
      setIsThinking(false);
      setIsTyping(false);
      const errorMsg: CopilotMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: "assistant",
        text: `Network error: ${err.message}`,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
  };

  const handleConfirmAction = async (messageId: string, action: CopilotAction) => {
    // Remove buttons to prevent multiple clicks
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, actions: [] } : msg))
    );
    setIsThinking(true);

    const assistantMsgId = Math.random().toString(36).substring(2, 9);
    let assistantText = "";

    try {
      const token = getSessionToken();
      const headers: any = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch("/api/copilot/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({ message: "Confirm action", action })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      setIsThinking(false);
      setIsTyping(true);

      let buffer = "";
      let finalData: any = null;

      const initialAssistantMsg: CopilotMessage = {
        id: assistantMsgId,
        role: "assistant",
        text: "",
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, initialAssistantMsg]);

      while (reader) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine) continue;

          try {
            const parsed = JSON.parse(cleanLine);
            if (parsed.done) {
              finalData = parsed.data;
            } else if (parsed.text) {
              assistantText += parsed.text;
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMsgId ? { ...msg, text: assistantText } : msg
                )
              );
            }
          } catch (e) {}
        }
      }

      setIsTyping(false);

      if (finalData) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: finalData.response || assistantText }
              : msg
          )
        );

        if (finalData.success) {
          window.dispatchEvent(new Event("mock-db-update"));
        }
      }
    } catch (err: any) {
      setIsThinking(false);
      setIsTyping(false);
      const errorMsg: CopilotMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: "assistant",
        text: `Network error: ${err.message}`,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
  };

  const handleCancelAction = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, actions: [] } : msg))
    );
    const cancelMsg: CopilotMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: "assistant",
      text: "Operation cancelled.",
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, cancelMsg]);
  };

  return (
    <div className="fixed top-0 right-0 h-screen bg-bg-main border-l border-border-main z-[100] shadow-2xl flex flex-col transition-all duration-300 animate-in slide-in-from-right duration-250 w-full sm:w-[380px] md:w-[420px]">
      {/* Header */}
      <CopilotHeader onClose={onClose} />

      {/* Message Area */}
      <Conversation 
        messages={messages} 
        onSelectAction={handleSendMessage}
        onConfirmAction={handleConfirmAction}
        onCancelAction={handleCancelAction}
        isThinking={isThinking}
        isTyping={isTyping}
      />

      {/* Input Area */}
      <PromptInput onSend={handleSendMessage} disabled={isThinking} />
    </div>
  );
}
