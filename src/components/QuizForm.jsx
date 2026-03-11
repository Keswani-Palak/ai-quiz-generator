// components/QuizForm.jsx

import { useState } from "react";
import { SparklesIcon } from "./Icons";

const DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"];
const DIFFICULTY_EMOJI = { Easy: "🟢", Medium: "🟡", Hard: "🔴" };

export default function QuizForm({ onGenerate, loading, darkMode }) {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(5);

  const handleSubmit = () => {
    if (!topic.trim() || loading) return;
    onGenerate({ topic: topic.trim(), difficulty, count });
  };

  const cardBg = darkMode ? "rgba(255,255,255,0.03)" : "#ffffff";
  const cardBorder = darkMode ? "rgba(255,255,255,0.08)" : "#e2e8f0";
  const inputBg = darkMode ? "rgba(255,255,255,0.05)" : "#f8fafc";
  const inputBorder = darkMode ? "rgba(255,255,255,0.1)" : "#e2e8f0";
  const textColor = darkMode ? "#e2e8f0" : "#1e293b";
  const labelColor = darkMode ? "#94a3b8" : "#64748b";

  return (
    <div className="max-w-xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-4"
          style={{
            background: "rgba(139,92,246,0.15)",
            border: "1px solid rgba(139,92,246,0.3)",
            color: "#7c3aed",
          }}
        >
          <SparklesIcon className="w-3.5 h-3.5" /> AI-Powered Quiz Generator
        </div>
        <h1 className="text-4xl font-black mb-3"
          style={{ fontFamily: "'Playfair Display', serif", lineHeight: 1.1,
            color: darkMode ? "#ffffff" : "#1e293b" }}>
          Test Your<br />
          <span style={{
            background: "linear-gradient(135deg,#7c3aed,#a855f7)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            Knowledge
          </span>
        </h1>
        <p className="text-sm" style={{ color: labelColor }}>
          Generate a custom quiz on any topic in seconds
        </p>
      </div>

      {/* Form card */}
      <div className="rounded-2xl p-6 space-y-5"
        style={{ background: cardBg, border: `1px solid ${cardBorder}`,
          boxShadow: darkMode ? "none" : "0 4px 24px rgba(139,92,246,0.08)" }}>

        {/* Topic */}
        <div>
          <label className="block text-xs font-semibold mb-2 uppercase tracking-widest"
            style={{ color: labelColor }}>
            Quiz Topic
          </label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="e.g. Photosynthesis, World War II, Python basics…"
            className="w-full rounded-xl px-4 py-3 text-sm outline-none"
            style={{ background: inputBg, border: `1px solid ${inputBorder}`,
              color: textColor, caretColor: "#7c3aed" }}
          />
        </div>

        {/* Difficulty */}
        <div>
          <label className="block text-xs font-semibold mb-2 uppercase tracking-widest"
            style={{ color: labelColor }}>
            Difficulty
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_LEVELS.map((d) => (
              <button key={d} onClick={() => setDifficulty(d)}
                className="py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{
                  background: difficulty === d
                    ? "linear-gradient(135deg,#7c3aed,#a855f7)"
                    : darkMode ? "rgba(255,255,255,0.04)" : "#f8fafc",
                  border: `1px solid ${difficulty === d ? "transparent"
                    : darkMode ? "rgba(255,255,255,0.08)" : "#e2e8f0"}`,
                  color: difficulty === d ? "#fff" : labelColor,
                  transform: difficulty === d ? "scale(1.02)" : "scale(1)",
                }}
              >
                {DIFFICULTY_EMOJI[d]} {d}
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        <div>
          <label className="block text-xs font-semibold mb-2 uppercase tracking-widest"
            style={{ color: labelColor }}>
            Number of Questions: <span style={{ color: "#7c3aed" }}>{count}</span>
          </label>
          <input type="range" min={3} max={15} value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full" style={{ accentColor: "#7c3aed",
              background: darkMode ? "rgba(255,255,255,0.1)" : "#e2e8f0" }}
          />
          <div className="flex justify-between text-xs mt-1" style={{ color: labelColor }}>
            <span>3</span><span>15</span>
          </div>
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} disabled={loading || !topic.trim()}
          className="w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2"
          style={{
            background: loading || !topic.trim()
              ? darkMode ? "rgba(255,255,255,0.05)" : "#f1f5f9"
              : "linear-gradient(135deg,#7c3aed,#a855f7)",
            color: loading || !topic.trim()
              ? darkMode ? "#64748b" : "#94a3b8" : "#fff",
            cursor: loading || !topic.trim() ? "not-allowed" : "pointer",
            boxShadow: loading || !topic.trim() ? "none" : "0 0 30px rgba(139,92,246,0.3)",
          }}
        >
          {loading ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              Generating Quiz…
            </>
          ) : (
            <><SparklesIcon className="w-4 h-4" /> Generate Quiz</>
          )}
        </button>
      </div>
    </div>
  );
}