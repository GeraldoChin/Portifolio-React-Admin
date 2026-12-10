import { useEffect, useMemo, useState } from "react";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import { API_BASE_URL, adminFetch } from "../../lib/api";
import { getTechnologyMeta, TECHNOLOGY_OPTIONS } from "../../lib/technologyCatalog";

const API_URL = API_BASE_URL + "/skills";
const EMPTY_FORM = { name: "", icon: "Code2", iconUrl: "", percent: 0, placement: "static" };

function parseTechnology(value) {
  if (value && typeof value === "object" && value.name) {
    return { name: value.name.trim(), iconUrl: value.iconUrl || "" };
  }
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === "object" && parsed.name) {
      return { name: parsed.name.trim(), iconUrl: parsed.iconUrl || "" };
    }
  } catch {}
  return { name: value.trim(), iconUrl: "" };
}

export default function SkillsPage() {
  const [skills, setSkills] = useState([]);
  const [projectTechnologies, setProjectTechnologies] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const fetchSkills = async () => {
    try {
      const response = await adminFetch(API_URL);
      if (!response.ok) throw new Error("Não foi possível carregar as tecnologias.");
      const data = await response.json();
      setSkills(Array.isArray(data) ? data : []);
    } catch (fetchError) {
      setError(fetchError.message);
    }
  };

  const fetchProjectTechnologies = async () => {
    try {
      const response = await adminFetch(API_BASE_URL + "/projects");
      if (!response.ok) return;
      const projects = await response.json();
      const unique = new Map();
      projects.flatMap((project) => project.techs || [])
        .map(parseTechnology)
        .filter((technology) => technology?.name)
        .forEach((technology) => unique.set(technology.name.toLocaleLowerCase(), technology));
      setProjectTechnologies([...unique.values()]);
    } catch (fetchError) {
      console.error("Não foi possível carregar as tecnologias dos projetos:", fetchError);
    }
  };

  useEffect(() => {
    fetchSkills();
    fetchProjectTechnologies();
  }, []);

  const technologyOptions = useMemo(() => {
    const options = [
      ...TECHNOLOGY_OPTIONS.map((name) => ({ name, iconUrl: "" })),
      ...projectTechnologies,
      ...skills.map((skill) => ({ name: skill.name, iconUrl: skill.iconUrl || "", icon: skill.icon })),
    ];
    const unique = new Map(options.map((technology) => [technology.name.toLocaleLowerCase(), technology]));
    return [...unique.values()].filter((technology) => (
      editingId || !skills.some((skill) => skill.name.toLocaleLowerCase() === technology.name.toLocaleLowerCase())
    ));
  }, [editingId, projectTechnologies, skills]);

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
  };

  const openForm = (skill = null) => {
    setError("");
    if (skill) {
      setEditingId(skill.id);
      setFormData({
        name: skill.name,
        icon: getTechnologyMeta(skill.name, skill.icon).icon,
        iconUrl: skill.iconUrl || "",
        percent: skill.percent || 0,
        placement: skill.placement || "static",
      });
    } else {
      setEditingId(null);
      setFormData(EMPTY_FORM);
    }
    setShowForm(true);
  };

  const chooseTechnology = (name) => {
    const technology = technologyOptions.find((item) => item.name === name);
    const meta = getTechnologyMeta(name, technology?.icon);
    setFormData((current) => ({
      ...current,
      name,
      icon: meta.icon,
      iconUrl: technology?.iconUrl || "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const payload = {
      ...formData,
      percent: formData.placement === "static" ? Number(formData.percent) : 0,
      sortOrder: editingId ? skills.find((skill) => skill.id === editingId)?.sortOrder || 0 : skills.length,
    };
    try {
      const response = await adminFetch(editingId ? API_URL + "/" + editingId : API_URL, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || "Não foi possível guardar a tecnologia.");
      }
      closeForm();
      await fetchSkills();
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const deleteSkill = async (skill) => {
    if (!window.confirm("Remover " + skill.name + " da secção de tecnologias?")) return;
    setError("");
    try {
      const response = await adminFetch(API_URL + "/" + skill.id, { method: "DELETE" });
      if (!response.ok) throw new Error("Não foi possível remover a tecnologia.");
      await fetchSkills();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const sections = [
    { key: "static", title: "Grelha estática", items: skills.filter((skill) => skill.placement !== "marquee") },
    { key: "marquee", title: "Faixa horizontal", items: skills.filter((skill) => skill.placement === "marquee") },
  ];

  return (
    <div className="space-y-8 bg-gray-950 p-4 sm:space-y-10 sm:p-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Gerir tecnologias</h2>
          <p className="mt-2 text-sm text-gray-400">Escolhe o ícone pelo nome e define em que secção aparece.</p>
        </div>
        <button onClick={() => openForm()} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 px-6 py-3 text-white shadow-lg transition-transform hover:scale-105">
          <FaPlus /> Nova tecnologia
        </button>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-500/20 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}

      {skills.length === 0 && !error && <p className="rounded-xl border border-white/10 bg-gray-900 p-6 text-gray-300">Ainda não há tecnologias guardadas. Adiciona a primeira para a gerir aqui.</p>}

      {sections.map((section) => (
        <section key={section.key} className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <h3 className="text-xl font-semibold text-white">{section.title}</h3>
            <span className="text-sm text-gray-400">{section.items.length}</span>
          </div>
          {section.items.length === 0 ? (
            <p className="text-sm text-gray-500">Nenhuma tecnologia nesta secção.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {section.items.map((skill) => {
                const { Icon, color } = getTechnologyMeta(skill.name, skill.icon);
                return (
                  <article key={skill.id} className="rounded-2xl border border-white/5 bg-gray-900/90 p-5">
                    <div className="mb-4 flex items-center gap-3">
                      {skill.iconUrl
                        ? <img src={skill.iconUrl} alt="" className="h-9 w-9 object-contain" />
                        : <Icon size={34} style={{ color }} />}
                      <h4 className="text-lg font-semibold text-white">{skill.name}</h4>
                    </div>
                    {section.key === "static" ? (
                      <div className="mb-4">
                        <div className="h-2 overflow-hidden rounded-full bg-gray-700">
                          <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500" style={{ width: (skill.percent || 0) + "%" }} />
                        </div>
                        <p className="mt-1 text-right text-sm text-gray-400">{skill.percent || 0}%</p>
                      </div>
                    ) : <p className="mb-4 text-sm text-gray-400">Movimento horizontal</p>}
                    <div className="flex justify-end gap-3">
                      <button onClick={() => openForm(skill)} aria-label={"Editar " + skill.name} className="rounded-lg bg-gray-800 p-2 text-gray-200 transition hover:bg-gray-700"><FaEdit /></button>
                      <button onClick={() => deleteSkill(skill)} aria-label={"Remover " + skill.name} className="rounded-lg bg-red-900/80 p-2 text-white transition hover:bg-red-700"><FaTrash /></button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ))}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-gray-900 p-6 shadow-2xl sm:p-8">
            <h3 className="mb-6 text-2xl font-semibold text-white">{editingId ? "Editar tecnologia" : "Adicionar tecnologia"}</h3>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-2 text-sm text-gray-300">
                Tecnologia
                <select required value={formData.name} onChange={(event) => chooseTechnology(event.target.value)} className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white outline-none focus:border-purple-500">
                  <option value="" disabled>Escolher tecnologia</option>
                  {formData.name && !technologyOptions.some((technology) => technology.name === formData.name) && <option value={formData.name}>{formData.name}</option>}
                  {technologyOptions.map((technology) => <option key={technology.name} value={technology.name}>{technology.name}</option>)}
                </select>
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-gray-800/70 p-4">
                {formData.iconUrl
                  ? <img src={formData.iconUrl} alt="" className="h-9 w-9 object-contain" />
                  : (() => { const { Icon, color } = getTechnologyMeta(formData.name, formData.icon); return <Icon size={34} style={{ color }} />; })()}
                <span className="text-sm text-gray-300">O ícone é escolhido automaticamente pelo nome.</span>
              </div>

              <label className="flex flex-col gap-2 text-sm text-gray-300">
                Mostrar em
                <select value={formData.placement} onChange={(event) => setFormData({ ...formData, placement: event.target.value })} className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white outline-none focus:border-purple-500">
                  <option value="static">Grelha estática</option>
                  <option value="marquee">Faixa horizontal em movimento</option>
                </select>
              </label>

              {formData.placement === "static" && (
                <label className="flex flex-col gap-2 text-sm text-gray-300">
                  Percentagem apresentada
                  <input type="number" min="0" max="100" required value={formData.percent} onChange={(event) => setFormData({ ...formData, percent: event.target.value })} className="rounded-xl border border-gray-700 bg-gray-800 p-3 text-white outline-none focus:border-purple-500" />
                </label>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeForm} className="rounded-xl bg-gray-700 px-5 py-2 text-white transition hover:bg-gray-600">Cancelar</button>
                <button type="submit" className="rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-5 py-2 font-medium text-white">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
