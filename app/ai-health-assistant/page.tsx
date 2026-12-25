"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Send,
  Sparkles,
  User,
  Trash2,
  Stethoscope,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestedSpecialty?: string;
}

const SUGGESTED_PROMPTS = [
  "I have a persistent headache and mild fever",
  "Which specialist should I see for chest pain?",
  "Tips for managing high blood pressure naturally",
  "How should I prepare for a fasting blood test?",
];

function getAssistantReply(query: string): {
  content: string;
  suggestedSpecialty?: string;
} {
  const q = query.toLowerCase();
  if (q.includes("chest") || q.includes("heart") || q.includes("pressure")) {
    return {
      content:
        "Chest discomfort or blood pressure concerns should be evaluated carefully. If you are experiencing severe chest pain, shortness of breath, or dizziness, please seek emergency medical care immediately. For routine evaluation or blood pressure management, consulting a Cardiologist is recommended.",
      suggestedSpecialty: "Cardiology",
    };
  }
  if (q.includes("headache") || q.includes("fever") || q.includes("cold")) {
    return {
      content:
        "A persistent headache with mild fever can be caused by viral infections, dehydration, or tension. Stay hydrated, rest, and monitor your temperature. If the fever exceeds 102°F (38.9°C) or lasts more than 3 days, please consult a General Physician.",
      suggestedSpecialty: "General Medicine",
    };
  }
  if (q.includes("skin") || q.includes("rash") || q.includes("acne")) {
    return {
      content:
        "Skin rashes or persistent irritation can stem from allergies, infections, or eczema. Avoid harsh soaps and scratching the area. A Dermatologist can provide an accurate diagnosis and targeted treatment.",
      suggestedSpecialty: "Dermatology",
    };
  }
  if (q.includes("blood test") || q.includes("fasting")) {
    return {
      content:
        "For a fasting blood test, avoid all food and drinks except plain water for 8–12 hours prior to your appointment. Continue taking prescribed medications unless your doctor advises otherwise.",
    };
  }
  return {
    content:
      "Thank you for sharing your symptoms. While I can provide general health information, a licensed physician can give you a proper diagnosis. Would you like to browse our verified doctors to book a consultation?",
    suggestedSpecialty: "General Medicine",
  };
}

export default function AiHealthAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm your HealthHelp AI Assistant. Describe your symptoms, ask a health question, or tell me what kind of care you're looking for, and I'll help guide you.",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (text?: string) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!text) setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = getAssistantReply(trimmed);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: reply.content,
        suggestedSpecialty: reply.suggestedSpecialty,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleClear = () => {
    setMessages((prev) => prev.slice(0, 1));
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl flex-col px-4 py-6">
      {/* Header */}
      <div className="mb-4 flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">
                AI Health Assistant
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                <Sparkles className="h-3 w-3" />
                Beta
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Instant symptom guidance &amp; specialist recommendations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={messages.length <= 1}
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Clear Chat
          </Button>
          <Link href="/doctors">
            <Button size="sm">
              <Stethoscope className="mr-1.5 h-3.5 w-3.5" />
              Find a Doctor
            </Button>
          </Link>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          This AI assistant provides general health information only and is not
          a substitute for professional medical advice, diagnosis, or treatment.
          In an emergency, call your local emergency services immediately.
        </p>
      </div>

      {/* Chat Container */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isUser
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {isUser ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>

                <div
                  className={`max-w-[80%] space-y-2 rounded-2xl px-4 py-3 text-sm ${
                    isUser
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-foreground"
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                  {msg.suggestedSpecialty && !isUser && (
                    <div className="pt-1">
                      <Link
                        href="/doctors"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-primary shadow-xs transition-colors hover:bg-accent"
                      >
                        Browse {msg.suggestedSpecialty} Specialists
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                  <p
                    className={`text-[10px] ${
                      isUser
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts */}
        {messages.length <= 1 && (
          <div className="border-t border-border bg-muted/20 px-5 py-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Try asking:
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2 border-t border-border bg-background p-4"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your symptoms or ask a health question..."
            className="flex-1"
            disabled={isTyping}
          />
          <Button type="submit" disabled={!input.trim() || isTyping}>
            <Send className="mr-1.5 h-4 w-4" />
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
