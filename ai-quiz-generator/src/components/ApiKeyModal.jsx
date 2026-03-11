// components/ApiKeyModal.jsx

import { useState } from "react";
import { KeyIcon } from "./Icons";

export default function ApiKeyModal({ onSave, darkMode }) {
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);

  const handleSave = () => {
    if (key.trim()) onSave(key.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)" }}>
      <div className="w-full max-w-md rounded-2xl p-8 border"
        style={{
          background: darkMode
            ? "linear-gradient(135deg,#0f1629 0%,#1a0f2e 100%)"
            : "#ffffff",
          borderColor: "rgba(139,92,246,0.3)",
          boxShadow: "0 0 60px rgba(139,92,246,0.15)",
        }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)" }}>
            <KeyIcon />
          </div>
          <div>
            <h2 className="font-bold text-lg"
              style={{ fontFamily: "'Playfair Display', serif",
                color: darkMode ? "#ffffff" : "#1e293b" }}>
              Gemini API Key
            </h2>
            <p className="text-xs" style={{ color: "#7c3aed" }}>Required to power AI features</p>
          </div>
        </div>

        <p className="text-sm mb-5" style={{ color: darkMode ? "#94a3b8" : "#64748b" }}>
          Your key is stored only in memory — never saved or sent anywhere except Google's API.
        </p>

        <div className="relative mb-4">
          <input
            type={show ? "text" : "password"}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="AIza..."
            className="w-full rounded-xl px-4 py-3 text-sm outline-none pr-20"
            style={{
              background: darkMode ? "rgba(255,255,255,0.05)" : "#f8fafc",
              border: "1px solid rgba(139,92,246,0.3)",
              color: darkMode ? "#e2e8f0" : "#1e293b",
              caretColor: "#7c3aed",
            }}
            autoFocus
          />
          <button onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded-lg"
            style={{ color: "#94a3b8" }}>
            {show ? "Hide" : "Show"}
          </button>
        </div>

        <button onClick={handleSave} disabled={!key.trim()}
          className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200"
          style={{
            background: key.trim() ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "#f1f5f9",
            color: key.trim() ? "#fff" : "#94a3b8",
            cursor: key.trim() ? "pointer" : "not-allowed",
          }}
        >
          Start Learning →
        </button>

        <p className="text-xs text-center mt-4" style={{ color: "#94a3b8" }}>
          Get a free key at{" "}
          <a href="https://aistudio.google.com" target="_blank" rel="noreferrer"
            style={{ color: "#7c3aed" }}>
            aistudio.google.com
          </a>
        </p>
      </div>
    </div>
  );
}