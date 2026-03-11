// pages/QuizPage.jsx

import { useState } from "react";
import QuizForm from "../components/QuizForm";
import QuestionCard from "../components/QuestionCard";
import ResultPage from "./ResultPage";
import ErrorBanner from "../components/ErrorBanner";
import { generateQuiz } from "../services/geminiService";
import { useApiKey } from "../context/APIContext";

const STAGE = { FORM: "form", QUIZ: "quiz", RESULT: "result" };

export default function QuizPage({ darkMode }) {
  const { apiKey } = useApiKey();

  const [stage, setStage] = useState(STAGE.FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [quizConfig, setQuizConfig] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);

  const handleGenerate = async (config) => {
    setError(null);
    setLoading(true);
    try {
      const qs = await generateQuiz(config.topic, config.difficulty, config.count, apiKey);
      setQuizConfig(config);
      setQuestions(qs);
      setCurrentIndex(0);
      setScore(0);
      setStage(STAGE.QUIZ);
    } catch (err) {
      setError(err.message || "Failed to generate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (isCorrect) => {
    if (isCorrect) setScore((s) => s + 1);
    if (currentIndex + 1 >= questions.length) {
      setStage(STAGE.RESULT);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleRetry = () => { setCurrentIndex(0); setScore(0); setStage(STAGE.QUIZ); };
  const handleNewQuiz = () => { setQuestions([]); setQuizConfig(null); setError(null); setStage(STAGE.FORM); };

  return (
    <div>
      <ErrorBanner message={error} onDismiss={() => setError(null)} darkMode={darkMode} />

      {stage === STAGE.FORM && (
        <QuizForm onGenerate={handleGenerate} loading={loading} darkMode={darkMode} />
      )}

      {stage === STAGE.QUIZ && questions[currentIndex] && (
        <QuestionCard
          key={currentIndex}
          question={questions[currentIndex]}
          index={currentIndex}
          total={questions.length}
          onAnswer={handleAnswer}
          darkMode={darkMode}
        />
      )}

      {stage === STAGE.RESULT && (
        <ResultPage
          score={score}
          total={questions.length}
          topic={quizConfig?.topic}
          onRetry={handleRetry}
          onNewQuiz={handleNewQuiz}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}