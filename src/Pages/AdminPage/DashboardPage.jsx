import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaProjectDiagram, FaUsers, FaStar, FaCogs } from "react-icons/fa";
import { API_BASE_URL, adminFetch } from "../../lib/api";

export default function Dashboard() {
  const [metrics, setMetrics] = useState({ projects: 0, contacts: 0, testimonials: 0, services: 0 });
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    adminFetch(`${API_BASE_URL}/dashboard`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then(setMetrics)
      .catch(() => {});
    fetch(`${API_BASE_URL}/projects`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then((items) => setProjects(items.slice(0, 5)))
      .catch(() => {});
  }, []);

  const stats = [
    { title: "Projetos", value: metrics.projects, icon: <FaProjectDiagram /> },
    { title: "Mensagens", value: metrics.contacts, icon: <FaUsers /> },
    { title: "Depoimentos", value: metrics.testimonials, icon: <FaStar /> },
    { title: "Serviços", value: metrics.services, icon: <FaCogs /> },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-wrap gap-3">
        <Link to="/admin/projects" className="rounded-lg bg-violet-500/20 px-4 py-2 text-violet-300">Novo projeto</Link>
        <Link to="/admin/services" className="rounded-lg bg-gray-800 px-4 py-2 text-gray-200">Gerir serviços</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div key={stat.title} className="rounded-xl border border-violet-400/20 bg-gray-900/80 p-6 flex items-center justify-between">
            <div><p className="text-sm text-gray-400">{stat.title}</p><p className="mt-1 text-2xl font-bold text-white">{stat.value}</p></div>
            <span className="text-3xl text-violet-400">{stat.icon}</span>
          </div>
        ))}
      </div>
      <section className="rounded-xl border border-violet-400/20 bg-gray-900/80 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">Projetos recentes</h2>
        {projects.length ? <div className="divide-y divide-white/5">{projects.map((project) => <div key={project.id} className="flex justify-between gap-4 py-3 text-sm"><span className="text-gray-200">{project.title}</span><span className="text-gray-400">{project.status}</span></div>)}</div> : <p className="text-sm text-gray-500">Ainda não há projetos registados.</p>}
      </section>
    </div>
  );
}
