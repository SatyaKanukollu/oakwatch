import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import LoginPage from "./components/LoginPage.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import SettingsPage from "./components/SettingsPage.jsx";

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("oakwatch_user")); }
    catch { return null; }
  });

  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.className = dark ? "" : "theme-light";
  }, [dark]);

  const handleLogin = (userData, token) => {
    localStorage.setItem("oakwatch_token", token);
    localStorage.setItem("oakwatch_user", JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("oakwatch_token");
    localStorage.removeItem("oakwatch_user");
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <DashboardLayout user={user} dark={dark} setDark={setDark} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
