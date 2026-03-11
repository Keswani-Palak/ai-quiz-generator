// pages/ChatbotPage.jsx

import { useState, useRef, useEffect, useCallback } from "react";
import ChatMessage from "../components/ChatMessage";
import { SendIcon } from "../components/Icons";
import { streamChatResponse } from "../services/geminiService";
import { useApiKey } from "../context/APIContext";

const INITIAL_MESSAGE = {
  role: "assistant",
  content: "Hi! I'm your AI learning assistant. Ask me anything — I'll explain it clearly with examples. What would you like to learn today? 🎓",
};

const SUGGESTED_PROMPTS = [
  "Explain quantum entanglement simply",
  "How does machine learning work?",
  "What is the Krebs cycle?",
  "Explain recursion with an example",
  "What caused World War I?",
  "How do vaccines work?",
];

export default function ChatbotPage({ darkMode }) {
  const { apiKey } = useApiKey();
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setError(null);
    if (textareaRef.current) textareaRef.current.style.height = "44px";

    const userMessage = { role: "user", content: text };
    const updatedHistory = [...messages, userMessage];
    setMessages(updatedHistory);
    setLoading(true);

    const streamingId = Date.now();
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "", streaming: true, id: streamingId },
    ]);

    try {
      let fullResponse = "";
      for await (const chunk of streamChatResponse(updatedHistory, apiKey)) {
        fullResponse += chunk;
        setMessages((prev) =>
          prev.map((m) => m.id === streamingId ? { ...m, content: fullResponse } : m)
        );
      }
      setMessages((prev) =>
        prev.map((m) => m.id === streamingId ? { ...m, streaming: false, id: undefined } : m)
      );
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== streamingId));
      setError(err.message || "Failed to get a response. Please try again.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [input, loading, messages, apiKey]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const inputBg = darkMode ? "rgba(255,255,255,0.05)" : "#ffffff";
  const inputBorder = darkMode ? "rgba(255,255,255,0.1)" : "#e2e8f0";
  const textColor = darkMode ? "#e2e8f0" : "#1e293b";
  const subColor = darkMode ? "#94a3b8" : "#64748b";

  return (
    <div className="flex flex-col max-w-3xl mx-auto" style={{ height: "calc(100vh - 130px)" }}>

      {/* Header */}
      <div className="text-center mb-6 flex-shrink-0">
        <h2 className="text-2xl font-black"
          style={{ fontFamily: "'Playfair Display', serif", color: darkMode ? "#ffffff" : "#1e293b" }}>
          Learning Assistant
        </h2>
        <p className="text-sm" style={{ color: subColor }}>Ask anything. Learn everything.</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
        {messages.map((msg, i) => (
          <ChatMessage key={msg.id ?? i} message={msg} darkMode={darkMode} />
        ))}

        {error && (
          <div className="text-xs px-4 py-2 rounded-xl text-center"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#dc2626" }}>
            ⚠ {error}{" "}
            <button onClick={() => setError(null)} className="underline opacity-70">Dismiss</button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts */}
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-4 flex-shrink-0">
          {SUGGESTED_PROMPTS.map((s) => (
            <button key={s}
              onClick={() => { setInput(s); inputRef.current?.focus(); }}
              className="text-xs px-3 py-1.5 rounded-full transition-all"
              style={{
                background: darkMode ? "rgba(139,92,246,0.1)" : "rgba(139,92,246,0.08)",
                border: "1px solid rgba(139,92,246,0.25)",
                color: "#7c3aed",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3 items-end flex-shrink-0">
        <textarea
          ref={(el) => { inputRef.current = el; textareaRef.current = el; }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={(e) => {
            e.target.style.height = "auto";
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
          }}
          placeholder="Ask a question… (Enter to send, Shift+Enter for newline)"
          rows={1}
          className="flex-1 rounded-xl px-4 py-3 text-sm outline-none resize-none"
          style={{ background: inputBg, border: `1px solid ${inputBorder}`,
            color: textColor, caretColor: "#7c3aed", minHeight: "44px", maxHeight: "120px" }}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
          style={{
            background: loading || !input.trim()
              ? darkMode ? "rgba(255,255,255,0.05)" : "#f1f5f9"
              : "linear-gradient(135deg,#7c3aed,#a855f7)",
            color: loading || !input.trim()
              ? darkMode ? "#475569" : "#94a3b8" : "#fff",
            cursor: loading || !input.trim() ? "not-allowed" : "pointer",
          }}
        >
          {loading
            ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            : <SendIcon />}
        </button>
      </div>
    </div>
  );
}