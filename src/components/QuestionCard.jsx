// components/QuestionCard.jsx

import { useState, useEffect, useRef, useCallback } from "react";
import { CheckIcon, XIcon } from "./Icons";

const OPTION_LETTERS = ["A", "B", "C", "D"];
const TIMER_SECONDS = 15;

export default function QuestionCard({ question, index, total, onAnswer, darkMode }) {
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const timerRef = useRef(null);
  const answeredRef = useRef(false); // ← prevents double-calling onAnswer

  useEffect(() => {
    answeredRef.current = false; // reset on new question
    setTimeLeft(TIMER_SECONDS);
    setSelected(null);
    setRevealed(false);
  }, [index]);

  useEffect(() => {
    if (revealed) {
      clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          if (!answeredRef.current) {
            answeredRef.current = true;
            setRevealed(true);
            setTimeout(() => onAnswer(false), 900);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [revealed]); // ← removed onAnswer from deps to prevent re-runs

  const handleSelect = (opt) => {
    if (revealed || answeredRef.current) return;
    answeredRef.current = true;
    clearInterval(timerRef.current);
    setSelected(opt);
    setRevealed(true);
    setTimeout(() => onAnswer(opt === question.answer), 900);
  };

  const timerColor =
    timeLeft > 10 ? "#16a34a" : timeLeft > 5 ? "#d97706" : "#dc2626";
  const timerPercent = (timeLeft / TIMER_SECONDS) * 100;

  return (
    <div className="max-w-2xl mx-auto">

      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: darkMode ? "#94a3b8" : "#64748b" }}>
          Question {index + 1} of {total}
        </span>

        {/* Countdown circle */}
        <div className="relative w-11 h-11">
          <svg className="w-11 h-11 -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15" fill="none"
              stroke={darkMode ? "rgba(255,255,255,0.1)" : "#e2e8f0"} strokeWidth="3" />
            <circle cx="18" cy="18" r="15" fill="none"
              stroke={timerColor} strokeWidth="3"
              strokeDasharray={`${2 * Math.PI * 15}`}
              strokeDashoffset={`${2 * Math.PI * 15 * (1 - timerPercent / 100)}`}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 0.9s linear, stroke 0.3s" }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-black"
            style={{ color: timerColor }}>
            {timeLeft}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex gap-1 mb-5">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className="h-1.5 flex-1 rounded-full transition-all duration-500"
            style={{
              background: i < index ? "#7c3aed" : i === index ? "#a78bfa"
                : darkMode ? "rgba(255,255,255,0.1)" : "#e2e8f0",
            }}
          />
        ))}
      </div>

      {/* Time's up banner */}
      {timeLeft === 0 && !selected && (
        <div className="rounded-xl px-4 py-2 mb-4 text-sm text-center font-semibold"
          style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626" }}>
          ⏰ Time's up!
        </div>
      )}

      {/* Question — font changed to DM Sans, bigger and bolder */}
      <div className="rounded-2xl p-6 mb-5"
        style={{
          background: darkMode ? "rgba(255,255,255,0.05)" : "#ffffff",
          border: `1px solid ${darkMode ? "rgba(255,255,255,0.08)" : "#e2e8f0"}`,
          boxShadow: "0 2px 12px rgba(139,92,246,0.08)",
        }}
      >
        <p className="text-base font-medium leading-relaxed"
          style={{
            fontFamily: "'DM Sans', sans-serif",  // ← changed from Playfair Display
            color: darkMode ? "#f1f5f9" : "#334155",
            letterSpacing: "0.01em",
          }}>
          {question.question}
        </p>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {question.options.map((opt, i) => {
          const isCorrect = opt === question.answer;
          const isSelected = opt === selected;

          let bg = darkMode ? "rgba(255,255,255,0.04)" : "#ffffff";
          let border = darkMode ? "rgba(255,255,255,0.08)" : "#e2e8f0";
          let textColor = darkMode ? "#e2e8f0" : "#1e293b";
          let badgeBg = darkMode ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.1)";
          let badgeColor = "#7c3aed";

          if (revealed) {
            if (isCorrect) {
              bg = darkMode ? "rgba(34,197,94,0.15)" : "#f0fdf4";
              border = "#86efac"; textColor = "#15803d";
              badgeBg = "#dcfce7"; badgeColor = "#15803d";
            } else if (isSelected) {
              bg = darkMode ? "rgba(239,68,68,0.15)" : "#fef2f2";
              border = "#fca5a5"; textColor = "#b91c1c";
              badgeBg = "#fee2e2"; badgeColor = "#b91c1c";
            }
          }

          return (
            <button key={i} onClick={() => handleSelect(opt)}
              className="w-full text-left rounded-xl px-5 py-4 transition-all duration-200 flex items-center gap-4"
              style={{
                background: bg, border: `1px solid ${border}`,
                color: textColor, cursor: revealed ? "default" : "pointer",
                boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
              }}
            >
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{ background: badgeBg, color: badgeColor }}>
                {revealed && isCorrect ? <CheckIcon /> : revealed && isSelected ? <XIcon /> : OPTION_LETTERS[i]}
              </span>
              <span className="text-sm font-medium">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}