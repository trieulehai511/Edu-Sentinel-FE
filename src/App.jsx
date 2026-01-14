import './App.css'
import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ExamPage from './pages/ExamPage';
import HistoryPage from './pages/HistoryPage';
import { RegisterPage } from './pages/RegisterPage';
import SubmissionDetailPage from './pages/SubmissionDetailPage';
import CreateHomeworkPage from './pages/CreateHomeworkPage';
import TeacherResultPage from './pages/TeacherResultPage';
function App() {
  // Kiểm tra xem trong túi (localStorage) đã có token chưa
  const [token, setToken] = useState(localStorage.getItem("token"));

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Route chính: Nếu có token thì vào Home, không thì đá về Login */}
        <Route
          path="/"
          element={token ? <HomePage token={token} onLogout={handleLogout} /> : <Navigate to="/login" />}
        />

        {/* Trang Login */}
        <Route
          path="/login"
          element={!token ? <LoginPage onLoginSuccess={handleLoginSuccess} /> : <Navigate to="/" />}
        />

        {/* Trang Exam */}
        <Route
          path="/exam/:id"
          element={token ? <ExamPage token={token} /> : <Navigate to="/login" />}
        />

        {/* Trang Register */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/history" element={token ? <HistoryPage token={token} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/history/:id" element={token ? <SubmissionDetailPage token={token} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/create-homework" element={token ? <CreateHomeworkPage token={token} /> : <Navigate to="/login" />} />
        <Route path="/homework-results/:id" element={token ? <TeacherResultPage token={token} /> : <Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App

