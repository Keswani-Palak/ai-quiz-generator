// context/ApiContext.js
// Global state for the Gemini API key across the app

import { createContext, useContext, useState } from "react";

const ApiContext = createContext(null);

export function ApiProvider({ children }) {
  const [apiKey, setApiKey] = useState(
    // Support .env key OR runtime entry
    process.env.REACT_APP_GEMINI_API_KEY || ""
  );

  return (
    <ApiContext.Provider value={{ apiKey, setApiKey }}>
      {children}
    </ApiContext.Provider>
  );
}

export function useApiKey() {
  const ctx = useContext(ApiContext);
  if (!ctx) throw new Error("useApiKey must be used inside <ApiProvider>");
  return ctx;
}