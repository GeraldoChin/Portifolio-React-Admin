import { useState, useEffect } from "react";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import { API_BASE_URL, adminFetch } from "../../lib/api";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    excerpt: "",
    content: "",
    image: null,
  });

  const API_URL = API_BASE_URL + "/blogs";

  // ===== ARRAY DE MESES =====
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // ===== FUNÇÃO PARA FORMATAR DATA =====
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  // ===== PEGAR BLOGS DO BACKEND =====
  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const res = await adminFetch(API_URL);
      const data = await res.json();
      setBlogs(data);
    } catch (err) {
      console.error("Erro ao buscar blogs:", err);
    }
  };

  // ===== CRIAR BLOG =====
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("author", formData.author);
      data.append("excerpt", formData.excerpt);
      const originalContent = Array.isArray(editingBlog?.content) ? editingBlog.content : null;
      const originalText = originalContent
        ?.map((block) => block.text || (block.items || []).join("\n"))
        .filter(Boolean)
        .join("\n\n");
      data.append("content", editingBlog && formData.content === originalText
        ? JSON.stringify(originalContent)
        : formData.content);
      if (formData.image) data.append("image", formData.image);

      const res = await adminFetch(editingBlog ? `${API_URL}/${editingBlog.id}` : API_URL, {
        method: editingBlog ? "PATCH" : "POST",
        body: data,
      });

      if (!res.ok) throw new Error("Erro ao criar blog");

      setFormData({ title: "", author: "", excerpt: "", content: "", image: null });
      if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
      setImagePreview("");
      setEditingBlog(null);
      setShowForm(false);

      fetchBlogs(); // atualizar lista
    } catch (err) {
      console.error("Erro ao criar blog:", err);
    }
  };

  // ===== DELETE BLOG =====
  const deleteBlog = async (id) => {
    const blog = blogs.find((item) => item.id === id);
    if (!window.confirm(`Tem a certeza de que deseja excluir o blog "${blog?.title || ""}"? Esta ação não pode ser desfeita.`)) return;
    try {
      const res = await adminFetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Erro ao deletar blog");

      setBlogs(blogs.filter((b) => b.id !== id));
    } catch (err) {
      console.error("Erro ao deletar blog:", err);
    }
  };

  const editBlog = (blog) => {
    const blocks = Array.isArray(blog.content) ? blog.content : [];
    setEditingBlog(blog);
    setFormData({
      title: blog.title || "",
      author: blog.author || "",
      excerpt: blog.excerpt || "",
      content: blocks.map((block) => block.text || (block.items || []).join("\n")).filter(Boolean).join("\n\n"),
      image: null,
    });
    setImagePreview(blog.imageUrl || blog.image || "");
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Gerenciar Blogs</h2>

        <button
          onClick={() => { setEditingBlog(null); setFormData({ title: "", author: "", excerpt: "", content: "", image: null }); setImagePreview(""); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-2 bg-[#a78bfa]/20 text-[#a78bfa] rounded-lg"
        >
          <FaPlus /> Novo Blog
        </button>
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-6">
          <form
            onSubmit={handleSubmit}
            className="my-auto w-full max-w-lg space-y-4 rounded-xl bg-gray-900 p-4 sm:p-6"
          >
            <input
              placeholder="Título"
              required
              className="w-full p-3 bg-gray-800 text-white rounded"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />

            <input
              placeholder="Autor"
              required
              className="w-full p-3 bg-gray-800 text-white rounded"
              value={formData.author}
              onChange={(e) =>
                setFormData({ ...formData, author: e.target.value })
              }
            />

            <input
              placeholder="Resumo"
              className="w-full p-3 bg-gray-800 text-white rounded"
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            />

            <textarea
              placeholder="Conteúdo do artigo"
              required
              className="w-full p-3 bg-gray-800 text-white rounded min-h-32"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            />

            <input
              type="file"
              className="text-white"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
                setFormData({ ...formData, image: file });
                setImagePreview(file ? URL.createObjectURL(file) : editingBlog?.imageUrl || editingBlog?.image || "");
              }}
            />
            {imagePreview && <div className="rounded-lg border border-white/10 bg-gray-950 p-2"><p className="mb-2 text-xs text-gray-400">Pré-visualização da imagem</p><img src={imagePreview} alt="Pré-visualização do artigo" className="max-h-56 w-full rounded object-contain" /></div>}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => { if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview); setImagePreview(""); setShowForm(false); setEditingBlog(null); }}>
                Cancelar
              </button>

              <button
                type="submit"
                className="bg-[#a78bfa] px-4 py-2 rounded"
              >
                {editingBlog ? "Guardar alterações" : "Salvar"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* LISTA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <div
            key={blog.id}
            className="bg-gray-900 rounded-xl overflow-hidden"
          >
            <img
              src={
                blog.imageUrl || blog.image || "/assets/placeholder.jpg"
              }
              alt={blog.title}
              className="h-40 w-full object-cover"
            />

            <div className="p-4">
              <h3 className="text-white font-semibold">{blog.title}</h3>
              <p className="text-gray-400 text-sm">By {blog.author}</p>
              <p className="text-gray-500 text-xs">{formatDate(blog.date)}</p>

              <button
                onClick={() => editBlog(blog)}
                className="mt-3 mr-4 inline-flex items-center gap-2 text-violet-300"
                aria-label={`Editar ${blog.title}`}
              >
                <FaEdit /> Editar
              </button>
              <button
                onClick={() => deleteBlog(blog.id)}
                className="mt-3 inline-flex items-center gap-2 text-red-400"
                aria-label={`Excluir ${blog.title}`}
              >
                <FaTrash /> Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
