// components/ChatMessage.jsx

export default function ChatMessage({ message, darkMode }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>

      {/* Avatar */}
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
        style={{
          background: isUser
            ? "linear-gradient(135deg,#7c3aed,#a855f7)"
            : darkMode ? "rgba(255,255,255,0.08)" : "#f1f5f9",
          color: isUser ? "#fff" : darkMode ? "#e2e8f0" : "#475569",
          border: `1px solid ${darkMode ? "rgba(255,255,255,0.1)" : "#e2e8f0"}`,
        }}
      >
        {isUser ? "U" : "✦"}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-lg rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser ? "rounded-tr-sm" : "rounded-tl-sm"}`}
        style={{
          background: isUser
            ? "linear-gradient(135deg,rgba(124,58,237,0.15),rgba(168,85,247,0.1))"
            : darkMode ? "rgba(255,255,255,0.05)" : "#ffffff",
          border: `1px solid ${isUser
            ? "rgba(139,92,246,0.3)"
            : darkMode ? "rgba(255,255,255,0.08)" : "#e2e8f0"}`,
          color: darkMode ? "#e2e8f0" : "#1e293b",
          whiteSpace: "pre-wrap",
          boxShadow: darkMode ? "none" : "0 1px 4px rgba(0,0,0,0.05)",
        }}
      >
        {message.content}
        {message.streaming && (
          <span className="inline-block w-1.5 h-4 ml-0.5 animate-pulse rounded-sm"
            style={{ background: "#7c3aed", verticalAlign: "text-bottom" }} />
        )}
      </div>
    </div>
  );
}