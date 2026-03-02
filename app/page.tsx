"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [signals, setSignals] = useState<string[]>([]);
  const [newSignal, setNewSignal] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [noise, setNoise] = useState<string[]>([]);
  const [newNoise, setNewNoise] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addSignal = () => {
    if (newSignal.trim()) {
      setSignals([...signals, newSignal.trim()]);
      setNewSignal("");
    }
  };

  const removeSignal = (index: number) => {
    setSignals(signals.filter((_, i) => i !== index));
  };

  const addNoise = () => {
    if (newNoise.trim()) {
      setNoise([...noise, newNoise.trim()]);
      setNewNoise("");
    }
  };

  const removeNoise = (index: number) => {
    setNoise(noise.filter((_, i) => i !== index));
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          signals,
        }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      setMessages([...updatedMessages, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages([
          ...updatedMessages,
          { role: "assistant", content: assistantText },
        ]);
      }
    } catch {
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: "Error connecting to AI. Check your API key.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const signalRatio =
    signals.length + noise.length > 0
      ? Math.round((signals.length / (signals.length + noise.length)) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Signal / Noise</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Focus on what moves the needle
          </p>
        </div>
        {(signals.length + noise.length) > 0 && (
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-400">Signal ratio</div>
            <div
              className={`text-2xl font-bold ${signalRatio >= 70 ? "text-green-400" : signalRatio >= 40 ? "text-yellow-400" : "text-red-400"}`}
            >
              {signalRatio}%
            </div>
          </div>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <aside className="w-72 border-r border-gray-800 flex flex-col overflow-y-auto">
          <div className="p-4 space-y-6">
            {/* Signals */}
            <div>
              <h2 className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-3">
                Signal — What matters
              </h2>
              <div className="flex gap-2 mb-3">
                <input
                  value={newSignal}
                  onChange={(e) => setNewSignal(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addSignal()}
                  placeholder="Add a priority..."
                  className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
                />
                <button
                  onClick={addSignal}
                  className="bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
                >
                  +
                </button>
              </div>
              <div className="space-y-2">
                {signals.length === 0 && (
                  <p className="text-xs text-gray-600 italic">
                    What are your real priorities?
                  </p>
                )}
                {signals.map((s, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 bg-gray-900 border border-green-900/50 rounded px-3 py-2"
                  >
                    <span className="text-green-400 mt-0.5 text-xs">●</span>
                    <span className="flex-1 text-sm text-gray-200">{s}</span>
                    <button
                      onClick={() => removeSignal(i)}
                      className="text-gray-600 hover:text-red-400 text-xs transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Noise */}
            <div>
              <h2 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-3">
                Noise — Distractions
              </h2>
              <div className="flex gap-2 mb-3">
                <input
                  value={newNoise}
                  onChange={(e) => setNewNoise(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addNoise()}
                  placeholder="Add a distraction..."
                  className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                />
                <button
                  onClick={addNoise}
                  className="bg-red-700 hover:bg-red-600 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
                >
                  +
                </button>
              </div>
              <div className="space-y-2">
                {noise.length === 0 && (
                  <p className="text-xs text-gray-600 italic">
                    What pulls your focus away?
                  </p>
                )}
                {noise.map((n, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 bg-gray-900 border border-red-900/50 rounded px-3 py-2"
                  >
                    <span className="text-red-400 mt-0.5 text-xs">○</span>
                    <span className="flex-1 text-sm text-gray-500 line-through">
                      {n}
                    </span>
                    <button
                      onClick={() => removeNoise(i)}
                      className="text-gray-600 hover:text-gray-400 text-xs transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick prompts */}
          {messages.length === 0 && (
            <div className="mt-auto p-4 border-t border-gray-800">
              <p className="text-xs text-gray-500 mb-2">Try asking:</p>
              <div className="space-y-1">
                {[
                  "What should I focus on today?",
                  "I feel scattered. Help me.",
                  "What's my highest-leverage task?",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="w-full text-left text-xs text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-800 rounded px-2 py-1.5 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Chat Panel */}
        <main className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full text-center">
                <div>
                  <div className="text-5xl mb-4">📡</div>
                  <h3 className="text-lg font-medium text-gray-300 mb-2">
                    Signal Coach
                  </h3>
                  <p className="text-sm text-gray-500 max-w-sm">
                    Add your signals on the left, then tell me what you&apos;re
                    working on. I&apos;ll help you cut the noise.
                  </p>
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-2xl rounded-lg px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-800 text-gray-100 border border-gray-700"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex justify-start">
                <div className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3">
                  <div className="flex gap-1">
                    {[0, 0.2, 0.4].map((delay) => (
                      <div
                        key={delay}
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${delay}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-800 p-4">
            <div className="flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && !e.shiftKey && sendMessage()
                }
                placeholder="What are you working on? What's pulling your attention?"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !input.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-3 rounded-lg text-sm font-medium transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
