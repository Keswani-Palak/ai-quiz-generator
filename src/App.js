// App.js

import { useState } from "react";
import { ApiProvider, useApiKey } from "./context/APIContext";
import Navbar from "./components/NavBar";
import ApiKeyModal from "./components/ApiKeyModal";
import QuizPage from "./pages/QuizPage";
import ChatbotPage from "./pages/ChatbotPage";

function Background({ darkMode }) {
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
      <div style={{
        position: "absolute", top: "-20%", left: "-10%",
        width: "50%", height: "50%",
        background: darkMode
          ? "radial-gradient(circle,rgba(124,58,237,0.12) 0%,transparent 70%)"
          : "radial-gradient(circle,rgba(139,92,246,0.08) 0%,transparent 70%)",
      }} />
      <div style={{
        position: "absolute", bottom: "-20%", right: "-10%",
        width: "50%", height: "50%",
        background: darkMode
          ? "radial-gradient(circle,rgba(168,85,247,0.08) 0%,transparent 70%)"
          : "radial-gradient(circle,rgba(168,85,247,0.05) 0%,transparent 70%)",
      }} />
    </div>
  );
}

function AppContent() {
  const { apiKey, setApiKey } = useApiKey();
  const [currentPage, setCurrentPage] = useState("quiz");
  const [darkMode, setDarkMode] = useState(false);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; box-sizing: border-box; }
        html, body, #root { height: 100%; margin: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.3); border-radius: 2px; }
        input[type=range] { -webkit-appearance: none; appearance: none; height: 4px; border-radius: 2px; outline: none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: linear-gradient(135deg,#7c3aed,#a855f7); cursor: pointer; }
      `}</style>

      {/* Page background */}
      <div style={{
        minHeight: "100vh",
        background: darkMode
          ? "#080810"
          : "linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 50%, #faf5ff 100%)",
        transition: "background 0.3s ease",
      }}>
        <Background darkMode={darkMode} />

        {!apiKey && <ApiKeyModal onSave={setApiKey} darkMode={darkMode} />}

        <div className="relative flex flex-col min-h-screen" style={{ zIndex: 1 }}>
          <Navbar
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            apiKeySet={!!apiKey}
            onResetKey={() => setApiKey("")}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode((d) => !d)}
          />

          <main className="flex-1 overflow-auto">
            <div className="px-4 py-8 max-w-4xl mx-auto">
              {currentPage === "quiz" && <QuizPage darkMode={darkMode} />}
              {currentPage === "chat" && <ChatbotPage darkMode={darkMode} />}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <ApiProvider>
      <AppContent />
    </ApiProvider>
  );
}