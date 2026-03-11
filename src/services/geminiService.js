// services/geminiService.js

const GEMINI_MODEL = "gemini-2.5-flash";
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}`;

// ─── QUIZ GENERATION ──────────────────────────────────────────────────────────

export async function generateQuiz(topic, difficulty, count, apiKey) {
  const prompt = buildQuizPrompt(topic, difficulty, count);

  // Auto retry up to 3 times with increasing temperature
  const temperatures = [0.4, 0.6, 0.8];
  let lastError = "";

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = await callGemini(prompt, apiKey, temperatures[attempt]);
      return parseQuizJSON(raw);
    } catch (err) {
      lastError = err.message;
      await new Promise((r) => setTimeout(r, 800));
    }
  }

  throw new Error(lastError || "Failed to generate quiz. Please try again.");
}

function buildQuizPrompt(topic, difficulty, count) {
  return `Generate ${count} multiple choice quiz questions about "${topic}" at ${difficulty} difficulty level.

CRITICAL OUTPUT RULES:
1. Return ONLY a JSON array. Absolutely nothing else.
2. No markdown, no code fences, no backticks, no explanation text.
3. No text before the opening [ bracket.
4. No text after the closing ] bracket.
5. All string values must use double quotes only.
6. Do not use backticks inside any string value - use single quotes instead.
7. Every question must have exactly 4 options.
8. The answer must be an exact copy of one of the 4 options.

REQUIRED JSON STRUCTURE:
[
  {
    "question": "Question text here",
    "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
    "answer": "Choice A"
  }
]

START THE JSON ARRAY NOW, NO PREAMBLE:`;
}

function parseQuizJSON(raw) {
  if (!raw || typeof raw !== "string") {
    throw new Error("Empty response from API. Please try again.");
  }

  // Step 1: Remove all markdown code fences
  let cleaned = raw
    .replace(/^```[\w]*\n?/gm, "")
    .replace(/```$/gm, "")
    .trim();

  // Step 2: Extract only the JSON array — from first [ to last ]
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");

  if (start === -1 || end === -1 || end < start) {
    throw new Error("Could not find a valid JSON array in the response. Please try again.");
  }

  cleaned = cleaned.slice(start, end + 1);

  // Step 3: Fix common Gemini formatting issues
  cleaned = cleaned
    .replace(/`/g, "'")                          // backticks → single quotes
    .replace(/[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g, " ") // control chars
    .replace(/,(\s*[}\]])/g, "$1")               // trailing commas
    .replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3') // unquoted keys → quoted keys
    .trim();

  // Step 4: Parse JSON
  let questions;
  try {
    questions = JSON.parse(cleaned);
  } catch (e) {
    // Step 5: Last resort — try extracting individual question objects
    try {
      const objects = cleaned.match(/\{[^{}]*"question"[^{}]*\}/gs);
      if (!objects || objects.length === 0) throw new Error("no objects found");
      const fixedArray = "[" + objects.join(",") + "]";
      questions = JSON.parse(fixedArray);
    } catch {
      throw new Error("Invalid JSON returned by API. Please try again.");
    }
  }

  // Step 6: Validate it's a non-empty array
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("No questions returned. Please try again.");
  }

  // Step 7: Validate and normalize each question
  return questions.map((q, i) => {
    // Validate question text
    if (!q.question || typeof q.question !== "string" || !q.question.trim()) {
      throw new Error(`Question ${i + 1} has missing or invalid question text.`);
    }

    // Validate options
    if (!Array.isArray(q.options)) {
      throw new Error(`Question ${i + 1} options must be an array.`);
    }
    if (q.options.length !== 4) {
      throw new Error(`Question ${i + 1} must have exactly 4 options (got ${q.options.length}).`);
    }

    const cleanOptions = q.options.map((o) => String(o).trim()).filter(Boolean);
    if (cleanOptions.length !== 4) {
      throw new Error(`Question ${i + 1} has empty options.`);
    }

    // Validate answer — case-insensitive match for safety
    const cleanAnswer = String(q.answer || "").trim();
    const matchedAnswer =
      cleanOptions.find((o) => o === cleanAnswer) ||
      cleanOptions.find((o) => o.toLowerCase() === cleanAnswer.toLowerCase());

    if (!matchedAnswer) {
      throw new Error(`Question ${i + 1}: answer "${cleanAnswer}" does not match any option.`);
    }

    return {
      question: q.question.trim(),
      options: cleanOptions,
      answer: matchedAnswer,
    };
  });
}

// ─── CHAT STREAMING ───────────────────────────────────────────────────────────

const CHAT_SYSTEM_PROMPT = `You are a brilliant, friendly AI learning assistant named LearnAI.
Your job is to help students understand any topic clearly and effectively.
Guidelines:
- Explain concepts with simple language and relatable analogies
- Use structured formatting where helpful
- Provide examples for abstract concepts
- Be encouraging and supportive
- Keep responses focused and not overly long`;

export async function* streamChatResponse(messages, apiKey) {
  const url = `${BASE_URL}:streamGenerateContent?alt=sse&key=${apiKey}`;

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: CHAT_SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.8, maxOutputTokens: 1024 },
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData?.error?.message || `API request failed with status ${res.status}`
    );
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const jsonStr = line.slice(6).trim();
      if (jsonStr === "[DONE]") return;
      try {
        const chunk = JSON.parse(jsonStr);
        const text = chunk?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) yield text;
      } catch {
        // skip malformed chunks
      }
    }
  }
}

// ─── SHARED HELPER ────────────────────────────────────────────────────────────

async function callGemini(prompt, apiKey, temperature = 0.5) {
  const url = `${BASE_URL}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        maxOutputTokens: 2048,
      },
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData?.error?.message || `API request failed with status ${res.status}`
    );
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from API.");
  return text;
}