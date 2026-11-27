import { useEffect, useState } from "react";
import { FaUserCircle, FaCog } from "react-icons/fa";
import { API_BASE_URL, adminFetch } from "../../lib/api";

export default function SettingsPage() {
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch(`${API_BASE_URL}/settings`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível carregar as configurações.");
        const settings = await response.json();
        setFormData({ name: settings.name || "", email: settings.email || "" });
      })
      .catch((loadError) => setError(loadError.message));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const response = await adminFetch(`${API_BASE_URL}/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Não foi possível guardar as configurações.");
      setMessage("Perfil guardado.");
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-white">Configurações</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-900/80 border border-purple-700/50 rounded-xl p-6 flex flex-col items-center gap-3">
          <FaUserCircle className="text-purple-400 text-6xl" />
          <h3 className="text-white font-semibold text-lg">{formData.name || "Perfil do portfólio"}</h3>
          <p className="text-gray-400">{formData.email}</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-gray-900/80 border border-purple-700/50 rounded-xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-lg flex items-center gap-2"><FaCog /> Perfil público</h3>
          <label className="block text-sm text-gray-400">Nome
            <input required value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} className="mt-1 w-full bg-gray-800 text-white p-3 rounded-lg border border-gray-700" />
          </label>
          <label className="block text-sm text-gray-400">Email
            <input required type="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} className="mt-1 w-full bg-gray-800 text-white p-3 rounded-lg border border-gray-700" />
          </label>
          {message && <p role="status" className="text-sm text-green-400">{message}</p>}
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-white">Guardar perfil</button>
        </form>
        <div className="md:col-span-2 rounded-xl border border-white/10 bg-gray-900/60 p-5 text-sm text-gray-400">
          O utilizador, a palavra-passe e o segredo de sessão são configurados nas variáveis privadas do backend (`ADMIN_USERNAME`, `ADMIN_PASSWORD` e `JWT_SECRET`).
        </div>
      </div>
    </div>
  );
}
