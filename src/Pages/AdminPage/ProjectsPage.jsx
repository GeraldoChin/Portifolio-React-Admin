import { useEffect, useState } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaProjectDiagram,
  FaStar,
  FaChartLine
} from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5001/api"}/projects`;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const projectImageUrl = (image) => {
  if (!image) return "";
  return image.startsWith("http") || image.startsWith("/") ? image : `/assets/${image}`;
};

async function projectRequest(url, options = {}) {
  const token = sessionStorage.getItem("portfolio_admin_token");
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) {
    sessionStorage.removeItem("portfolio_admin_token");
    window.location.assign("/admin");
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || "Não foi possível concluir a operação.");
  }
  return response.status === 204 ? null : response.json();
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    status: "Planejado",
    featured: false,
    featuredOrder: "0",
    image: null
  });

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && !ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Escolha uma imagem JPEG, PNG, WebP ou GIF.");
      event.target.value = "";
      return;
    }
    if (file && file.size > MAX_IMAGE_SIZE) {
      setError("A imagem deve ter no máximo 5 MB.");
      event.target.value = "";
      return;
    }
    setError("");
    setFormData((current) => ({ ...current, image: file }));
  };

  // 🔹 Buscar projetos
  const fetchProjects = async () => {
    try {
      const [projectData, categoryData] = await Promise.all([
        projectRequest(API_URL),
        projectRequest(`${API_URL}/categories`),
      ]);
      setProjects(projectData);
      setCategories(categoryData);
    } catch (err) {
      console.error(err);
      setError(err.message || "Não foi possível carregar os projetos.");
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // 🔹 Abrir modal (novo ou editar)
  const openForm = (project = null) => {
    setShowForm(true);

    if (project) {
      setEditingProject(project);
      setFormData({
        title: project.title,
        description: project.description,
        category: project.category,
        status: project.status,
        featured: project.featured,
        featuredOrder: String(project.featuredOrder || 0),
        image: null
      });
    } else {
      setEditingProject(null);
      setFormData({
        title: "",
        description: "",
        category: "",
        status: "Planejado",
        featured: false,
        featuredOrder: "0",
        image: null
      });
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProject(null);
    setFormData({
      title: "",
      description: "",
      category: "",
      status: "Planejado",
      featured: false,
      featuredOrder: "0",
      image: null
    });
  };

  // 🔹 Criar / Editar
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("status", formData.status);
    data.append("featured", String(formData.featured));
    data.append("featuredOrder", formData.featuredOrder);
    if (formData.image) data.append("image", formData.image);

    try {
      if (editingProject) {
        await projectRequest(`${API_URL}/${editingProject.id}`, {
          method: "PATCH",
          body: data
        });
      } else {
        await projectRequest(API_URL, {
          method: "POST",
          body: data
        });
      }

      closeForm();
      fetchProjects();
    } catch (err) {
      console.error("Erro ao salvar projeto:", err);
      setError(err.message || "Erro ao salvar projeto.");
    }
  };

  const addCategory = async (event) => {
    event.preventDefault();
    try {
      await projectRequest(`${API_URL}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName }),
      });
      setNewCategoryName("");
      fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteCategory = async (category) => {
    if (category._count.projects > 0) return;
    try {
      await projectRequest(`${API_URL}/categories/${category.id}`, { method: "DELETE" });
      fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  };

  // 🔹 Deletar
  const deleteProject = async (id) => {
    if (!confirm("Deseja realmente excluir este projeto?")) return;

    try {
      await projectRequest(`${API_URL}/${id}`, { method: "DELETE" });
      fetchProjects();
    } catch (err) {
      console.error("Erro ao deletar projeto:", err);
      setError(err.message || "Erro ao apagar projeto.");
    }
  };

  // 🔹 Estatísticas
  const statusCounts = [
    { name: "Concluído", value: projects.filter(p => p.status === "Concluído").length },
    { name: "Em progresso", value: projects.filter(p => p.status === "Em progresso").length },
    { name: "Planejado", value: projects.filter(p => p.status === "Planejado").length },
  ];

  const COLORS = ["#16a34a", "#eab308", "#6b7280"];

  const stats = [
    { title: "Total de Projetos", value: projects.length, icon: <FaProjectDiagram /> },
    { title: "Concluídos", value: statusCounts[0].value, icon: <FaStar /> },
    { title: "Em progresso", value: statusCounts[1].value, icon: <FaChartLine /> },
  ];

  return (
    <div className="space-y-8 animate-fadeIn p-6">

      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Gerenciar Projetos</h2>
        <button
          type="button"
          onClick={() => openForm()}
          className="flex items-center gap-2 px-5 py-2 bg-[#a78bfa]/20 text-[#a78bfa] rounded-lg hover:bg-[#a78bfa]/30 transition"
        >
          <FaPlus /> Novo Projeto
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-950/50 p-3 text-sm text-red-300">{error}</p>}

      <section className="rounded-xl border border-white/10 bg-gray-900/70 p-5">
        <div className="mb-4">
          <h3 className="font-semibold text-white">Categorias</h3>
          <p className="text-xs text-gray-400">{categories.length}/5 categorias. As categorias em uso não podem ser removidas.</p>
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <span key={category.id} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-gray-800 px-3 py-1.5 text-sm text-gray-200">
              {category.name}
              <button type="button" disabled={category._count.projects > 0} onClick={() => deleteCategory(category)} title={category._count.projects > 0 ? "Reatribua os projetos antes de remover" : "Remover categoria"} className="text-gray-400 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30">×</button>
            </span>
          ))}
          {categories.length === 0 && <span className="text-sm text-amber-300">Adicione uma categoria para poder criar projetos.</span>}
        </div>
        <form onSubmit={addCategory} className="flex flex-col gap-2 sm:flex-row">
          <input value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} maxLength={40} placeholder="Nova categoria" required disabled={categories.length >= 5} className="min-w-0 flex-1 rounded-lg bg-gray-800 p-2.5 text-white disabled:opacity-50" />
          <button type="submit" disabled={categories.length >= 5} className="rounded-lg bg-violet-400 px-4 py-2 font-semibold text-gray-950 disabled:opacity-50">Adicionar categoria</button>
        </form>
      </section>

      {/* Cards + Gráfico */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 grid sm:grid-cols-3 gap-6">
          {stats.map((s, i) => (
            <div key={i} className="bg-gray-900/80 rounded-xl p-6 flex items-center gap-4">
              <div className="text-3xl text-[#a78bfa]">{s.icon}</div>
              <div>
                <p className="text-gray-400 text-sm">{s.title}</p>
                <h3 className="text-white text-xl font-semibold">{s.value}</h3>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 bg-gray-900/80 rounded-xl p-6">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusCounts} dataKey="value" nameKey="name" outerRadius={80} label>
                {statusCounts.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(p => (
          <div key={p.id} className="bg-gray-900/80 rounded-xl overflow-hidden">
            {(p.imageUrl || p.image) && (
              <img
                src={projectImageUrl(p.imageUrl || p.image)}
                alt={p.title}
                className="w-full h-40 object-cover"
              />
            )}
            <div className="p-4">
              <h3 className="text-white font-semibold">{p.title}</h3>
              <p className="text-gray-400 text-sm">{p.category}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabela */}
      <div className="bg-gray-900/80 rounded-xl p-6 overflow-x-auto">
        <table className="w-full text-gray-300">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="p-3">Título</th>
              <th className="p-3">Categoria</th>
              <th className="p-3">Status</th>
              <th className="p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(p => (
              <tr key={p.id} className="hover:bg-gray-800">
                <td className="p-3">{p.title}</td>
                <td className="p-3">{p.category}</td>
                <td className="p-3">{p.status}</td>
                <td className="p-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openForm(p)}
                    className="p-2 bg-gray-700 rounded"
                  >
                    <FaEdit />
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteProject(p.id)}
                    className="p-2 bg-red-700 rounded"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <form
            onSubmit={handleSubmit}
            className="bg-gray-900 p-6 rounded-xl w-full max-w-lg space-y-4"
          >
            <input
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="Título"
              required
              className="w-full p-3 bg-gray-800 text-white rounded"
            />

            <textarea
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descrição (opcional)"
              className="w-full p-3 bg-gray-800 text-white rounded"
            />

            <select value={formData.category} onChange={(event) => setFormData({ ...formData, category: event.target.value })} required className="w-full rounded bg-gray-800 p-3 text-white">
              <option value="" disabled>Selecione uma categoria</option>
              {categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
            </select>

            <select
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value })}
              className="w-full p-3 bg-gray-800 text-white rounded"
            >
              <option value="Planejado">Planejado</option>
              <option value="Em progresso">Em progresso</option>
              <option value="Concluído">Concluído</option>
            </select>

            <label className="flex items-center gap-3 text-sm text-gray-200">
              <input type="checkbox" checked={formData.featured} disabled={!formData.featured && projects.filter((project) => project.featured).length >= 4} onChange={(event) => setFormData({ ...formData, featured: event.target.checked })} />
              Destacar na página inicial ({projects.filter((project) => project.featured).length}/4 selecionados)
            </label>
            {formData.featured && <label className="block text-sm text-gray-300">Ordem na página inicial
              <select value={formData.featuredOrder} onChange={(event) => setFormData({ ...formData, featuredOrder: event.target.value })} className="mt-2 w-full rounded bg-gray-800 p-3 text-white">
                {[0, 1, 2, 3].map((order) => <option key={order} value={String(order)}>Posição {order + 1}</option>)}
              </select>
            </label>}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageChange}
              className="text-white"
            />

            <div className="flex justify-end gap-3">
              <button type="button" onClick={closeForm}>Cancelar</button>
              <button type="submit" className="bg-[#a78bfa] px-4 py-2 rounded">
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
