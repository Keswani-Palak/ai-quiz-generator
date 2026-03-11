// components/ErrorBanner.jsx

export default function ErrorBanner({ message, onDismiss, darkMode }) {
  if (!message) return null;

  return (
    <div className="max-w-xl mx-auto mb-6 px-4 py-3 rounded-xl flex items-start gap-3"
      style={{
        background: "rgba(239,68,68,0.1)",
        border: "1px solid rgba(239,68,68,0.3)",
        color: darkMode ? "#fca5a5" : "#dc2626",
      }}
    >
      <span className="text-lg flex-shrink-0">⚠</span>
      <div className="text-sm flex-1">
        <strong>Error: </strong>{message}
      </div>
      <button onClick={onDismiss} className="text-xs underline opacity-70 flex-shrink-0">
        Dismiss
      </button>
    </div>
  );
}