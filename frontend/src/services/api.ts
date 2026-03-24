// Major Project/frontend/src/services/api.ts
import axios from 'axios';
import { 
  Chapter, 
  Summary, 
  Question, 
  Difficulty, 
  EvaluationResult, 
  TestPaper,
  AuthResponse
} from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  // CRITICAL: This allows the browser to send/receive cookies automatically
  withCredentials: true, 
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Upload Service ---
export const uploadChapter = async (file: File): Promise<Chapter> => {
  const formData = new FormData();
  formData.append('file', file);
  
  // Note: For multipart/form-data, don't set Content-Type header manually.
  // Axios will set the correct multipart boundary automatically.
  const response = await api.post('/upload/chapter', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

// --- Dashboard Services ---
export const fetchDashboardData = async () => {
  const response = await api.get('/dashboard/');
  return response.data;
};

export const fetchUserChapters = async () => {
  const response = await api.get('/chapters/');
  return response.data;
};

// --- Existing AI Services ---
export const generateSummary = async (chapterId: string): Promise<Summary> => {
  const response = await api.post('/summaries/generate', { chapterId });
  return response.data;
};

export const generateQuestions = async (chapterId: string, difficulty: Difficulty): Promise<Question[]> => {
  const response = await api.post('/questions/generate', { chapterId, difficulty });
  return response.data;
};

export const submitMCQAnswers = async (answers: { questionId: string; selectedOption: string }[]): Promise<EvaluationResult> => {
  const response = await api.post('/evaluation/mcq', { answers });
  return response.data;
};

export const generateTest = async (chapterId: string, marks: 15 | 25 | 40 | 80): Promise<TestPaper> => {
  const response = await api.post('/test/generate', { chapterId, marks });
  return response.data;
};

// --- Auth Services ---
export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const signup = async (name: string, email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post('/auth/signup', { name, email, password });
  return response.data;
};

export const requestPasswordReset = async (email: string): Promise<{ message: string; token?: string }> => {
  const response = await api.post('/auth/request-reset', { email });
  return response.data;
};

export const resetPassword = async (token: string, password: string): Promise<{ message: string }> => {
  const response = await api.post('/auth/reset-password', { token, password });
  return response.data;
};

export default api;