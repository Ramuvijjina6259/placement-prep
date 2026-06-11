import axios from 'axios'

// Base API instance — swap BASE_URL for your backend endpoint
const BASE_URL = import.meta.env.VITE_API_URL || '/_/backend/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Request interceptor (add auth token if needed)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor for unified error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('studentId')
      localStorage.removeItem('studentName')
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login'
      }
    }
    const message = error.response?.data?.message || error.message || 'Something went wrong'
    return Promise.reject(new Error(message))
  },
)

/* ─── Assessment ─────────────────────────────── */
export const submitAssessment = (data) => api.post('/assessment', data)

/* ─── Chat ───────────────────────────────────── */
export const sendMessage = (payload) => api.post('/chat', payload)
export const getHistory = (sessionId) => api.get(`/chat/history/${sessionId}`)
export const deleteSession = (sessionId) => api.delete(`/chat/session/${sessionId}`)

/* ─── Plan ───────────────────────────────────── */
export const getWeeklyPlan = (studentId) => api.get(`/plan/${studentId}`)
export const updateTaskStatus = (taskId, status) => api.patch(`/tasks/${taskId}`, { status })
export const deleteTask = (taskId) => api.delete(`/tasks/${taskId}`)

/* ─── Progress ───────────────────────────────── */
export const getProgress = (studentId) => api.get(`/progress/${studentId}`)
export const getQuizQuestions = (topic) => api.get(`/progress/quiz/questions?topic=${topic}`)
export const submitQuizScore = (quizData) => api.post('/progress/quiz', quizData)

/* ─── Auth ───────────────────────────────────── */
export const loginWithFirebase = (firebaseData) => api.post('/users/firebase-auth', firebaseData)

export default api
