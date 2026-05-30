import axios from "axios";

const RAW_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/**
 * Normalize baseURL to avoid double slashes issues:
 * - ensures no trailing slash
 */
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

// Create axios instance
const client = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor — attach token & session ID ──────────
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("gs_token");
    const sessionId = localStorage.getItem("gs_session_id");

    config.headers = config.headers || {};

    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (sessionId) config.headers["x-session-id"] = sessionId;

    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — unwrap data or throw clean error ──
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    // Helpful log in dev; safe in prod too (no secrets included)
    console.error(`API Error${status ? ` [${status}]` : ""}:`, message);

    return Promise.reject(new Error(message));
  }
);

// ── API calls ────────────────────────────────────────────────
export const api = {
  // ── Session ──
  createSession: (username) => client.post("/session/create", { username }),

  updateStep: (currentStep, completedStep) =>
    client.patch("/session/step", { currentStep, completedStep }),

  saveAnswers: (answers) => client.patch("/session/answers", { answers }),

  saveSocial: (socialAnswer) => client.patch("/session/social", { socialAnswer }),

  getSession: () => client.get("/session/me"),

  // ── Questions ──
  getQuestions: () => client.get("/questions"),

  getSocialQuestion: () => client.get("/questions/social"),

  // ── Images ──
  getImages: () => client.get("/images"),

  uploadImages: (formData) =>
    client.post("/images/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  saveArrangement: (arrangement) => client.post("/images/arrange", { arrangement }),

  // ── Wishes ──
  sendWish: (wish, senderName, recipients) =>
    client.post("/wishes/send", { wish, senderName, recipients }),

  getWishes: () => client.get("/wishes"),

  // ── Notes ──
  getNotes: () => client.get("/notes"),

  createNote: (data) => client.post("/notes", data),

  updateNote: (id, data) => client.put(`/notes/${id}`, data),

  deleteNote: (id) => client.delete(`/notes/${id}`),

  pinNote: (id) => client.patch(`/notes/${id}/pin`),

  // ── Tasks ──
  getTasks: (params) => client.get("/tasks", { params }),

  createTask: (data) => client.post("/tasks", data),

  updateTask: (id, data) => client.put(`/tasks/${id}`, data),

  completeTask: (id) => client.patch(`/tasks/${id}/complete`),

  deleteTask: (id) => client.delete(`/tasks/${id}`),

  // ── Quotes ──
  getMotivationalQuotes: (username) =>
    client.get("/quotes/motivational", { params: { username } }),

  getRandomQuotes: (count) => client.get("/quotes/random", { params: { count } }),

  // ── YouTube ──
  searchYouTube: (q, maxResults = 12, pageToken) =>
    client.get("/youtube/search", { params: { q, maxResults, pageToken } }),

  getVideoDetail: (videoId) => client.get(`/youtube/video/${videoId}`),

  // ── AI (DeepSeek/Gemini via backend) ──
  /**
   * mode: "notes" | "wish" | "generic"
   * returns: { success: true, suggestion: string }
   */
  aiSuggest: (text, mode = "notes") =>
    client.post("/ai/suggest", { text, mode }),

  // ── Health ──
  health: () => client.get("/health"),
};

export default client;