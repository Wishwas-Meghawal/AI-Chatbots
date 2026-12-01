export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const BOT_META = {
  "gym-bot": {
    accent: "gym",
    colorVar: "var(--bot-gym)",
    iconName: "Dumbbell",
    tagline: "Strength programming, progressive overload, and sports nutrition.",
    topicHint: "workouts, hypertrophy splits, exercise form, and sports nutrition",
    cannotAsk: [
      "Software debugging or algorithm design",
      "Medical diagnoses, prescriptions, or clinical care",
      "Financial, legal, or general trivia",
    ],
    suggestedQuestions: [
      "Design a 4-day upper/lower split for hypertrophy.",
      "How much protein per kg bodyweight supports muscle growth?",
      "Warm-up progression before heavy barbell squats?",
      "How should I structure progressive overload across 8 weeks?",
    ],
  },
  "coding-bot": {
    accent: "coding",
    colorVar: "var(--bot-coding)",
    iconName: "Code2",
    tagline: "Clean architecture, TypeScript/JS patterns, databases, and debugging.",
    topicHint: "programming, algorithms, databases, full-stack architecture, and debugging",
    cannotAsk: [
      "Workout routines or calorie plans",
      "Medical symptoms or lifestyle diagnostics",
      "Cooking recipes or unrelated general trivia",
    ],
    suggestedQuestions: [
      "Implement debounce and throttle in JavaScript with cleanup.",
      "Compare B-Tree compound indexing in MongoDB vs PostgreSQL.",
      "How do I structure an Axios 401 refresh queue without races?",
      "Explain Promise.all vs Promise.allSettled with error handling.",
    ],
  },
  "health-bot": {
    accent: "health",
    colorVar: "var(--bot-health)",
    iconName: "HeartPulse",
    tagline: "Preventative habits, sleep hygiene, ergonomics, and hydration.",
    topicHint: "sleep hygiene, hydration, desk ergonomics, and preventative wellness",
    cannotAsk: [
      "Clinical diagnosis or prescription medication changes",
      "Emergency symptom triage (redirects to 911/112/988)",
      "Software engineering or bodybuilding cycles",
    ],
    suggestedQuestions: [
      "Evidence-based evening habits for deeper sleep?",
      "How much water intake supports focus during desk work?",
      "Posture and neck stretches for long coding sessions?",
      "How does chronic stress disrupt recovery and energy?",
    ],
  },
  "creative-bot": {
    accent: "creative",
    colorVar: "var(--bot-creative)",
    iconName: "Feather",
    tagline: "Storytelling structure, worldbuilding, dialogue, and imagery.",
    topicHint: "creative fiction, character arcs, worldbuilding, and narrative prose",
    cannotAsk: [
      "Backend server debugging or database schemas",
      "Workout splits or clinical health advice",
      "Non-fiction technical troubleshooting",
    ],
    suggestedQuestions: [
      "Outline a tight three-act short story set on a rainy train.",
      "How do I write distinct character voices in tense dialogue?",
      "Give me three grounded sci-fi worldbuilding constraints.",
      "Rewrite a flat opening scene with sharper sensory detail.",
    ],
  },
  default: {
    accent: "coding",
    colorVar: "var(--accent)",
    iconName: "Bot",
    tagline: "Domain-scoped AI assistant with active topic guardrails.",
    topicHint: "specialized domain topics enforced by the active topic guard",
    cannotAsk: ["Questions outside this bot's configured domain"],
    suggestedQuestions: [
      "What topics are within your scope?",
      "Give me an example question you handle well.",
      "How do you handle off-topic prompts?",
    ],
  },
};

export function normalizeBotSlug(slug = "") {
  const s = (slug || "").trim().toLowerCase();
  if (BOT_META[s]) return s;
  const withSuffix = `${s.replace(/-bot$/, "")}-bot`;
  if (BOT_META[withSuffix]) return withSuffix;
  return "default";
}

export function getBotMeta(slug = "") {
  return BOT_META[normalizeBotSlug(slug)] || BOT_META.default;
}

export function getBotTopicHint(slug = "") {
  return getBotMeta(slug).topicHint;
}

export function getBotSuggestedQuestions(slug = "", customQuestions = []) {
  if (Array.isArray(customQuestions) && customQuestions.length > 0) {
    return customQuestions;
  }
  return getBotMeta(slug).suggestedQuestions;
}

export const BOT_TONE_CLASSES = {
  gym: {
    text: "text-bot-gym",
    bgSoft: "bg-bot-gym/10",
    border: "border-bot-gym/35",
    ring: "ring-bot-gym/40",
    bar: "bg-bot-gym",
  },
  health: {
    text: "text-bot-health",
    bgSoft: "bg-bot-health/10",
    border: "border-bot-health/35",
    ring: "ring-bot-health/40",
    bar: "bg-bot-health",
  },
  coding: {
    text: "text-bot-coding",
    bgSoft: "bg-bot-coding/10",
    border: "border-bot-coding/35",
    ring: "ring-bot-coding/40",
    bar: "bg-bot-coding",
  },
  creative: {
    text: "text-bot-creative",
    bgSoft: "bg-bot-creative/10",
    border: "border-bot-creative/35",
    ring: "ring-bot-creative/40",
    bar: "bg-bot-creative",
  },
};
