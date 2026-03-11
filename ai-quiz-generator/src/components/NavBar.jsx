// components/Navbar.jsx

import {
  BrainIcon,
  SparklesIcon,
  MessageSquareIcon,
  SunIcon,
  MoonIcon,
} from "./Icons";

export default function Navbar({
  currentPage,
  onPageChange,
  apiKeySet,
  onResetKey,
  darkMode,
  onToggleDark,
}) {
  const navItems = [
    { id: "quiz", label: "Quiz", icon: <SparklesIcon className="w-4 h-4" /> },
    {
      id: "chat",
      label: "Chat",
      icon: <MessageSquareIcon className="w-4 h-4" />,
    },
  ];

  return (
    <header
      className="flex items-center justify-between px-6 py-4 border-b"
      style={{
        borderColor: darkMode ? "rgba(255,255,255,0.06)" : "#e2e8f0",
        background: darkMode ? "rgba(8,8,16,0.85)" : "rgba(255,255,255,0.85)",
        backdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)" }}
        >
          <BrainIcon className="w-4 h-4 text-white" />
        </div>
        <span
          className="font-black text-lg tracking-tight"
          style={{
            fontFamily: "'Montserrat', sans-serif",
            color: darkMode ? "#ffffff" : "#1e293b",
            letterSpacing: "-0.03em",
            fontSize: "1.25rem",
          }}
        >
          LearnAI
        </span>
      </div>

      {/* Page switcher */}
      <nav
        className="flex gap-1 p-1 rounded-xl"
        style={{
          background: darkMode ? "rgba(255,255,255,0.04)" : "#f1f5f9",
          border: `1px solid ${darkMode ? "rgba(255,255,255,0.07)" : "#e2e8f0"}`,
        }}
      >
        {navItems.map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => onPageChange(id)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
            style={{
              background:
                currentPage === id
                  ? "linear-gradient(135deg,#7c3aed,#a855f7)"
                  : "transparent",
              color:
                currentPage === id ? "#fff" : darkMode ? "#94a3b8" : "#64748b",
            }}
          >
            {icon} {label}
          </button>
        ))}
      </nav>

      {/* Right side: theme toggle + API status */}
      <div className="flex items-center gap-2">
        {/* Dark/Light toggle */}
        <button
          onClick={onToggleDark}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200"
          style={{
            background: darkMode ? "rgba(255,255,255,0.08)" : "#f1f5f9",
            border: `1px solid ${darkMode ? "rgba(255,255,255,0.12)" : "#e2e8f0"}`,
            color: darkMode ? "#fbbf24" : "#7c3aed",
          }}
          title={darkMode ? "Switch to Light mode" : "Switch to Dark mode"}
        >
          {darkMode ? (
            <SunIcon className="w-4 h-4" />
          ) : (
            <MoonIcon className="w-4 h-4" />
          )}
        </button>

        {/* API key status */}
        {!apiKeySet && (
          <div
            className="text-xs px-3 py-1.5 rounded-lg"
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.2)",
              color: "#dc2626",
            }}
          >
            No API Key
          </div>
        )}
      </div>
    </header>
  );
}
