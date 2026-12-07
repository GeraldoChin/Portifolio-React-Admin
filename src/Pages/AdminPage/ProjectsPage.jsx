import { useEffect, useState } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaProjectDiagram,
  FaStar,
  FaChartLine,
  FaChevronLeft,
  FaChevronRight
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

const PROJECTS_PER_PAGE = 6;

function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Paginação de projetos" className="flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
      <span className="text-gray-400">Página {page} de {pageCount}</span>
      <div className="flex gap-2">
        <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-gray-800 px-3 py-2 text-gray-200 transition hover:border-violet-400/50 disabled:cursor-not-allowed disabled:opacity-40"><FaChevronLeft /> Anterior</button>
        <button type="button" onClick={() => onChange(page + 1)} disabled={page >= pageCount} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-gray-800 px-3 py-2 text-gray-200 transition hover:border-violet-400/50 disabled:cursor-not-allowed disabled:opacity-40">Próxima <FaChevronRight /></button>
      </div>
    </nav>
  );
}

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
    throw new Error(result.message || "NÃ£o foi possÃ­vel concluir a operaÃ§Ã£o.");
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
  const [projectsPage, setProjectsPage] = useState(1);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    status: "Planejado",
    featured: false,
    featuredOrder: "0",
    showLiveSite: false,
    liveUrl: "",
    images: [],
    coverImageIndex: 0,
  });

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.some((file) => !ALLOWED_IMAGE_TYPES.includes(file.type))) {
      setError("Escolha uma imagem JPEG, PNG, WebP ou GIF.");
      event.target.value = "";
      return;
    }
    if (files.some((file) => file.size > MAX_IMAGE_SIZE)) {
      setError("A imagem deve ter no mÃ¡ximo 5 MB.");
      event.target.value = "";
      return;
    }
    if (files.length > 10 - formData.images.length) {
      setError("Selecione até 10 imagens por projeto.");
      event.target.value = "";
      return;
    }
    setError("");
    setFormData((current) => {
      const added = files.map((file) => ({ file, url: URL.createObjectURL(file), existing: false }));
      return { ...current, images: [...current.images, ...added], coverImageIndex: current.images.length ? current.coverImageIndex : 0 };
    });
    event.target.value = "";
  };

  // ðŸ”¹ Buscar projetos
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
      setError(err.message || "NÃ£o foi possÃ­vel carregar os projetos.");
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // ðŸ”¹ Abrir modal (novo ou editar)
  const openForm = (project = null) => {
    setShowForm(true);

    if (project) {
      setEditingProject(project);
      const projectImages = (project.gallery?.length ? project.gallery : project.imageUrl ? [project.imageUrl] : []).map((url) => ({ url: projectImageUrl(url), storedUrl: url, existing: true }));
      if (project.imageUrl && !projectImages.some((image) => image.url === projectImageUrl(project.imageUrl))) {
        projectImages.unshift({ url: projectImageUrl(project.imageUrl), storedUrl: project.imageUrl, existing: true });
      }
      setFormData({
        title: project.title,
        description: project.description,
        category: project.category,
        status: project.status,
        featured: project.featured,
        featuredOrder: String(project.featuredOrder || 0),
        showLiveSite: Boolean(project.liveUrl),
        liveUrl: project.liveUrl || "",
        images: projectImages,
        coverImageIndex: Math.max(0, projectImages.findIndex((image) => image.url === projectImageUrl(project.imageUrl))),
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
        showLiveSite: false,
        liveUrl: "",
        images: [],
        coverImageIndex: 0,
      });
    }
  };

  const closeForm = () => {
    formData.images.filter((image) => !image.existing).forEach((image) => URL.revokeObjectURL(image.url));
    setShowForm(false);
    setEditingProject(null);
    setFormData({
      title: "",
      description: "",
      category: "",
      status: "Planejado",
      featured: false,
      featuredOrder: "0",
      showLiveSite: false,
      liveUrl: "",
      images: [],
      coverImageIndex: 0,
    });
  };

  // ðŸ”¹ Criar / Editar
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("status", formData.status);
    data.append("featured", String(formData.featured));
    data.append("featuredOrder", formData.featuredOrder);
    data.append("liveUrl", formData.showLiveSite ? formData.liveUrl.trim() : "");
    formData.images.forEach((image) => {
      if (!image.existing && image.file) data.append("images", image.file);
    });
    data.append("gallery", JSON.stringify(formData.images.filter((image) => image.existing).map((image) => image.storedUrl || image.url)));
    data.append("coverImageIndex", String(formData.coverImageIndex));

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

  // ðŸ”¹ Deletar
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

  // ðŸ”¹ EstatÃ­sticas
  const statusCounts = [
    { name: "ConcluÃ­do", value: projects.filter(p => p.status === "ConcluÃ­do").length },
    { name: "Em progresso", value: projects.filter(p => p.status === "Em progresso").length },
    { name: "Planejado", value: projects.filter(p => p.status === "Planejado").length },
  ];

  const COLORS = ["#16a34a", "#eab308", "#6b7280"];
  const pageCount = Math.max(1, Math.ceil(projects.length / PROJECTS_PER_PAGE));
  const currentProjects = projects.slice((projectsPage - 1) * PROJECTS_PER_PAGE, projectsPage * PROJECTS_PER_PAGE);
  useEffect(() => setProjectsPage((page) => Math.min(page, pageCount)), [pageCount]);

  const stats = [
    { title: "Total de Projetos", value: projects.length, icon: <FaProjectDiagram /> },
    { title: "ConcluÃ­dos", value: statusCounts[0].value, icon: <FaStar /> },
    { title: "Em progresso", value: statusCounts[1].value, icon: <FaChartLine /> },
  ];

  return (
    <div className="space-y-8 animate-fadeIn p-6">

      {/* CabeÃ§alho */}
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
          <p className="text-xs text-gray-400">{categories.length}/5 categorias. As categorias em uso nÃ£o podem ser removidas.</p>
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <span key={category.id} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-gray-800 px-3 py-1.5 text-sm text-gray-200">
              {category.name}
              <button type="button" disabled={category._count.projects > 0} onClick={() => deleteCategory(category)} title={category._count.projects > 0 ? "Reatribua os projetos antes de remover" : "Remover categoria"} className="text-gray-400 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30">Ã—</button>
            </span>
          ))}
          {categories.length === 0 && <span className="text-sm text-amber-300">Adicione uma categoria para poder criar projetos.</span>}
        </div>
        <form onSubmit={addCategory} className="flex flex-col gap-2 sm:flex-row">
          <input value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} maxLength={40} placeholder="Nova categoria" required disabled={categories.length >= 5} className="min-w-0 flex-1 rounded-lg bg-gray-800 p-2.5 text-white disabled:opacity-50" />
          <button type="submit" disabled={categories.length >= 5} className="rounded-lg bg-violet-400 px-4 py-2 font-semibold text-gray-950 disabled:opacity-50">Adicionar categoria</button>
        </form>
      </section>

      {/* Cards + GrÃ¡fico */}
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
        {currentProjects.map(p => (
          <div key={p.id} className="bg-gray-900/80 rounded-xl overflow-hidden">
            {(p.imageUrl || p.image) && (
              <img
                src={projectImageUrl(p.imageUrl || p.image)}
                alt={p.title}
                className="w-full h-40 object-cover"
                onLoad={(event) => {
                  const image = event.currentTarget;
                  const portrait = image.naturalHeight > image.naturalWidth;
                  image.classList.toggle("object-contain", portrait);
                  image.classList.toggle("object-cover", !portrait);
                  image.parentElement?.classList.toggle("bg-gray-950", portrait);
                }}
              />
            )}
            <div className="p-4">
              <h3 className="text-white font-semibold">{p.title}</h3>
              <p className="text-gray-400 text-sm">{p.category}</p>
            </div>
          </div>
        ))}
      </div>

      <Pagination page={projectsPage} pageCount={pageCount} onChange={setProjectsPage} />

      {/* Tabela */}
      <div className="rounded-xl bg-gray-900/80 p-3 sm:p-6">
        <h3 className="mb-4 text-lg font-semibold text-white">Projetos cadastrados</h3>
        <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px] text-gray-300">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="p-3">TÃ­tulo</th>
              <th className="p-3">Categoria</th>
              <th className="p-3">Status</th>
              <th className="p-3">AÃ§Ãµes</th>
            </tr>
          </thead>
          <tbody>
            {currentProjects.map(p => (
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
        <div className="space-y-3 md:hidden">
          {currentProjects.map((p) => (
            <article key={p.id} className="rounded-lg border border-white/10 bg-gray-950/70 p-4 text-sm">
              <h3 className="break-words font-semibold text-white">{p.title}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-violet-300">{p.category}</span>
                <span className="rounded-full bg-gray-800 px-2.5 py-1 text-gray-300">{p.status}</span>
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-white/10 pt-3">
                <button type="button" onClick={() => openForm(p)} aria-label={`Editar ${p.title}`} className="rounded-lg bg-gray-800 p-2.5 text-violet-300"><FaEdit /></button>
                <button type="button" onClick={() => deleteProject(p.id)} aria-label={`Excluir ${p.title}`} className="rounded-lg bg-red-800/70 p-2.5 text-red-200"><FaTrash /></button>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4"><Pagination page={projectsPage} pageCount={pageCount} onChange={setProjectsPage} /></div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-6">
          <form
            onSubmit={handleSubmit}
            className="bg-gray-900 p-6 rounded-xl w-full max-w-lg space-y-4"
          >
            <input
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="TÃ­tulo"
              required
              className="w-full p-3 bg-gray-800 text-white rounded"
            />

            <textarea
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="DescriÃ§Ã£o (opcional)"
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
              <option value="ConcluÃ­do">ConcluÃ­do</option>
            </select>

            <div className="space-y-2 rounded-lg border border-white/10 bg-gray-800/50 p-3">
              <label className="flex items-center gap-3 text-sm text-gray-200">
                <input type="checkbox" checked={formData.showLiveSite} onChange={(event) => setFormData((current) => ({ ...current, showLiveSite: event.target.checked }))} />
                Mostrar a opção “Site ao vivo” no portfólio
              </label>
              {formData.showLiveSite && (
                <input type="url" value={formData.liveUrl} onChange={(event) => setFormData((current) => ({ ...current, liveUrl: event.target.value }))} placeholder="https://exemplo.com" required className="w-full rounded bg-gray-800 p-3 text-white" />
              )}
            </div>

            <label className="flex items-center gap-3 text-sm text-gray-200">
              <input type="checkbox" checked={formData.featured} disabled={!formData.featured && projects.filter((project) => project.featured).length >= 4} onChange={(event) => setFormData({ ...formData, featured: event.target.checked })} />
              Destacar na pÃ¡gina inicial ({projects.filter((project) => project.featured).length}/4 selecionados)
            </label>
            {formData.featured && <label className="block text-sm text-gray-300">Ordem na pÃ¡gina inicial
              <select value={formData.featuredOrder} onChange={(event) => setFormData({ ...formData, featuredOrder: event.target.value })} className="mt-2 w-full rounded bg-gray-800 p-3 text-white">
                {[0, 1, 2, 3].map((order) => <option key={order} value={String(order)}>PosiÃ§Ã£o {order + 1}</option>)}
              </select>
            </label>}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onChange={handleImageChange}
              className="w-full text-sm text-white file:mr-3 file:rounded-lg file:border-0 file:bg-gray-700 file:px-3 file:py-2 file:text-white"
            />
            <p className="text-xs text-gray-400">Selecione atÃ© 10 imagens. Marque uma como capa do cartÃ£o.</p>
            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {formData.images.map((image, index) => (
                  <div key={`${image.url}-${index}`} className={`relative overflow-hidden rounded-lg border ${formData.coverImageIndex === index ? "border-violet-400 ring-2 ring-violet-400/40" : "border-white/10"}`}>
                    <img src={image.url} alt={`PrÃ©-visualizaÃ§Ã£o ${index + 1}`} className="h-24 w-full bg-gray-950 object-contain" />
                    <label className="flex min-h-9 cursor-pointer items-center gap-2 bg-gray-800 px-2 py-2 text-[11px] text-gray-200">
                      <input type="radio" name="project-cover" checked={formData.coverImageIndex === index} onChange={() => setFormData((current) => ({ ...current, coverImageIndex: index }))} />
                      Capa do cartÃ£o
                    </label>
                    <button type="button" onClick={() => { if (!image.existing) URL.revokeObjectURL(image.url); setFormData((current) => { const images = current.images.filter((_, imageIndex) => imageIndex !== index); return { ...current, images, coverImageIndex: images.length ? Math.min(current.coverImageIndex > index ? current.coverImageIndex - 1 : current.coverImageIndex, images.length - 1) : 0 }; }); }} aria-label={`Eliminar imagem ${index + 1}`} title="Eliminar imagem" className="absolute right-1 top-1 rounded-full bg-red-700/90 p-1.5 text-white shadow hover:bg-red-600"><FaTrash size={11} /></button>
                  </div>
                ))}
              </div>
            )}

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
