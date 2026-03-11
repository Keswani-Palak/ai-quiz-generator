// pages/ResultPage.jsx

import { RotateCcwIcon, SparklesIcon } from "../components/Icons";

function getGrade(percentage) {
  if (percentage >= 90) return { label: "Outstanding!", emoji: "🏆", color: "#f59e0b" };
  if (percentage >= 70) return { label: "Great Job!", emoji: "🌟", color: "#7c3aed" };
  if (percentage >= 50) return { label: "Good Effort!", emoji: "👍", color: "#3b82f6" };
  return { label: "Keep Practicing!", emoji: "📚", color: "#ec4899" };
}

export default function ResultPage({ score, total, topic, onRetry, onNewQuiz, darkMode }) {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const grade = getGrade(percentage);

  const cardBg = darkMode ? "rgba(255,255,255,0.03)" : "#ffffff";
  const cardBorder = darkMode ? "rgba(255,255,255,0.08)" : "#e2e8f0";
  const textColor = darkMode ? "#f1f5f9" : "#1e293b";
  const subColor = darkMode ? "#94a3b8" : "#64748b";

  const stats = [
    { label: "Correct", value: score, color: "#16a34a" },
    { label: "Wrong", value: total - score, color: "#dc2626" },
    { label: "Score", value: `${percentage}%`, color: grade.color },
  ];

  return (
    <div className="max-w-lg mx-auto text-center">
      <div className="text-6xl mb-4 animate-bounce">{grade.emoji}</div>

      <h2 className="text-3xl font-black mb-2"
        style={{ fontFamily: "'Playfair Display', serif", color: textColor }}>
        {grade.label}
      </h2>
      <p className="text-sm mb-8" style={{ color: subColor }}>
        Quiz on <span style={{ color: "#7c3aed" }}>{topic}</span>
      </p>

      {/* Score ring */}
      <div className="inline-flex items-center justify-center w-40 h-40 rounded-full mb-8"
        style={{
          background: `conic-gradient(${grade.color} ${percentage * 3.6}deg, ${darkMode ? "rgba(255,255,255,0.05)" : "#f1f5f9"} 0deg)`,
          boxShadow: `0 0 40px ${grade.color}30`,
        }}
      >
        <div className="w-28 h-28 rounded-full flex flex-col items-center justify-center"
          style={{ background: darkMode ? "#0f0a1a" : "#ffffff" }}>
          <span className="text-3xl font-black" style={{ color: grade.color }}>
            {percentage}%
          </span>
          <span className="text-xs" style={{ color: subColor }}>
            {score}/{total} correct
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl py-4"
            style={{ background: cardBg, border: `1px solid ${cardBorder}`,
              boxShadow: darkMode ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: subColor }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button onClick={onRetry}
          className="flex-1 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
          style={{
            background: darkMode ? "rgba(255,255,255,0.05)" : "#f8fafc",
            border: `1px solid ${darkMode ? "rgba(255,255,255,0.1)" : "#e2e8f0"}`,
            color: darkMode ? "#e2e8f0" : "#475569",
          }}
        >
          <RotateCcwIcon /> Retry Quiz
        </button>
        <button onClick={onNewQuiz}
          className="flex-1 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
          style={{
            background: "linear-gradient(135deg,#7c3aed,#a855f7)",
            color: "#fff",
            boxShadow: "0 0 20px rgba(139,92,246,0.3)",
          }}
        >
          <SparklesIcon className="w-4 h-4" /> New Quiz
        </button>
      </div>
    </div>
  );
}