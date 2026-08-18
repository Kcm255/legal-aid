// services/api.js — Axios-based API service layer

import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,
});

// ── Session ────────────────────────────────────────────────────────────────────
export async function createSession(existingId = null, language = "en") {
  const res = await api.post("/api/session", {
    session_id: existingId,
    language,
  });
  return res.data;
}

export async function getSessionHistory(sessionId) {
  const res = await api.get(`/api/session/${sessionId}/history`);
  return res.data;
}

// ── Upload ─────────────────────────────────────────────────────────────────────
export async function uploadDocument(file, sessionId, language, onProgress) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("session_id", sessionId);
  formData.append("language", language);

  const res = await api.post("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });
  return res.data;
}

// ── Status Polling ─────────────────────────────────────────────────────────────
export async function getJobStatus(jobId) {
  const res = await api.get(`/api/status/${jobId}`);
  return res.data;
}

// ── Chat ───────────────────────────────────────────────────────────────────────
export async function sendChatMessage(question, jobId, sessionId, language) {
  const res = await api.post("/api/chat", {
    question,
    job_id: jobId,
    session_id: sessionId,
    language,
  });
  return res.data;
}

// ── Audio ──────────────────────────────────────────────────────────────────────
export function getAudioUrl(filename) {
  return `${BASE_URL}/api/audio/${filename}`;
}

// ── Health ─────────────────────────────────────────────────────────────────────
export async function healthCheck() {
  const res = await api.get("/api/health");
  return res.data;
}

export default api;
