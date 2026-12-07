import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import Sidebar from "../Components/Admin/Sidebar";
import Header from "../Components/Admin/Header";

import Dashboard from "../Pages/AdminPage/DashboardPage";
import Projects from "../Pages/AdminPage/ProjectsPage";
import Services from "../Pages/AdminPage/ServicesPage";
import Experience from "../Pages/AdminPage/ExperiencePage";
import Education from "../Pages/AdminPage/Educationpage";
import Skills from "../Pages/AdminPage/SkillsPage";
import Testimonials from "../Pages/AdminPage/TestimonialsPage";
import Settings from "../Pages/AdminPage/SettingsPage";
import Blogs from "../Pages/AdminPage/BlogsPage";
import Contact from "../Pages/AdminPage/ContactPage"; // Nova página de Contact

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

function AdminLogin({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed.");
      sessionStorage.setItem("portfolio_admin_token", data.access_token);
      onLogin(data.access_token);
    } catch (loginError) {
      setError(loginError.message || "Could not connect to the API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center px-4 text-white">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-2xl border border-white/10 bg-gray-900 p-8 shadow-xl">
        <div>
          <h1 className="text-2xl font-bold">Área administrativa</h1>
          <p className="mt-2 text-sm text-gray-400">Inicie sessão para gerir o portfólio.</p>
        </div>
        <label className="block text-sm text-gray-300">Utilizador
          <input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} className="mt-2 w-full rounded-lg bg-gray-800 p-3 text-white outline-none focus:ring-2 focus:ring-violet-400" />
        </label>
        <label className="block text-sm text-gray-300">Palavra-passe
          <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-lg bg-gray-800 p-3 text-white outline-none focus:ring-2 focus:ring-violet-400" />
        </label>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-violet-400 px-4 py-3 font-semibold text-gray-950 disabled:opacity-60">
          {loading ? "A entrar..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}

export default function AdminLayout() {
  const [token, setToken] = useState(() => sessionStorage.getItem("portfolio_admin_token"));
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!token) return <AdminLogin onLogin={setToken} />;

  const logout = () => {
    sessionStorage.removeItem("portfolio_admin_token");
    setToken(null);
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-gray-950 text-white">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogout={logout}
      />

      <div className="flex h-dvh min-w-0 min-h-0 flex-1 flex-col overflow-hidden">
        <Header />

        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6">
          <div className="mb-5 flex justify-end">
            <button type="button" onClick={logout} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 hover:bg-white/5">Terminar sessão</button>
          </div>
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="projects" element={<Projects />} />
            <Route path="services" element={<Services />} />
            <Route path="experience" element={<Experience />} />
            <Route path="education" element={<Education />} />
            <Route path="skills" element={<Skills />} />
            <Route path="testimonials" element={<Testimonials />} />
            <Route path="settings" element={<Settings />} />
            <Route path="blogs" element={<Blogs />} />
            <Route path="contact" element={<Contact />} /> {/* Página de Contact */}
          </Routes>
        </main>
      </div>
    </div>
  );
}
