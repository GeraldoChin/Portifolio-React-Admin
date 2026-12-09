import { useRef, useEffect, useState } from "react";
import { FaQuestionCircle, FaReact, FaHtml5, FaCss3Alt, FaNodeJs } from "react-icons/fa";
import { SiTailwindcss, SiJavascript, SiTypescript } from "react-icons/si";
import {
  SiReact, SiNextdotjs, SiNodedotjs, SiNestjs, SiHtml5, SiCss3, SiPhp,
  SiMysql, SiMongodb, SiPostgresql, SiDocker, SiPython, SiCplusplus,
  SiCodeigniter, SiFigma, SiWordpress, SiShopify,
} from "react-icons/si";
import { Code2 } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { API_BASE_URL } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

// 🔹 Ícone + cor oficial de cada tecnologia
const Icons = {
  FaReact:       { Icon: FaReact,       color: "#61DAFB" }, // React azul-ciano
  FaHtml5:       { Icon: FaHtml5,       color: "#E34F26" }, // HTML5 laranja
  FaCss3Alt:     { Icon: FaCss3Alt,     color: "#2965F1" }, // CSS3 azul
  SiTailwindcss: { Icon: SiTailwindcss, color: "#38BDF8" }, // Tailwind ciano
  SiJavascript:  { Icon: SiJavascript,  color: "#F7DF1E" }, // JavaScript amarelo
  SiTypescript:  { Icon: SiTypescript,  color: "#3178C6" }, // TypeScript azul
  FaNodeJs:      { Icon: FaNodeJs,      color: "#68A063" }, // Node.js verde
};

const DEFAULT_SKILLS = [
  { name: "React", icon: "FaReact", percent: 50 },
  { name: "HTML5", icon: "FaHtml5", percent: 85 },
  { name: "CSS3", icon: "FaCss3Alt", percent: 65 },
  { name: "TailwindCSS", icon: "SiTailwindcss", percent: 85 },
  { name: "JavaScript", icon: "SiJavascript", percent: 40 },
  { name: "Node.js", icon: "FaNodeJs", percent: 40 },
];

const technologyIcons = {
  react: { Icon: SiReact, color: "#61DAFB" },
  "react native": { Icon: SiReact, color: "#61DAFB" },
  html: { Icon: SiHtml5, color: "#E34F26" },
  html5: { Icon: SiHtml5, color: "#E34F26" },
  css: { Icon: SiCss3, color: "#1572B6" },
  css3: { Icon: SiCss3, color: "#1572B6" },
  javascript: { Icon: SiJavascript, color: "#F7DF1E" },
  js: { Icon: SiJavascript, color: "#F7DF1E" },
  typescript: { Icon: SiTypescript, color: "#3178C6" },
  "node.js": { Icon: SiNodedotjs, color: "#68A063" },
  nestjs: { Icon: SiNestjs, color: "#E0234E" },
  "next.js": { Icon: SiNextdotjs, color: "#FFFFFF" },
  nextjs: { Icon: SiNextdotjs, color: "#FFFFFF" },
  tailwind: { Icon: SiTailwindcss, color: "#38BDF8" },
  tailwindcss: { Icon: SiTailwindcss, color: "#38BDF8" },
  php: { Icon: SiPhp, color: "#8892BF" },
  mysql: { Icon: SiMysql, color: "#4479A1" },
  mongodb: { Icon: SiMongodb, color: "#47A248" },
  postgresql: { Icon: SiPostgresql, color: "#4169E1" },
  docker: { Icon: SiDocker, color: "#2496ED" },
  python: { Icon: SiPython, color: "#3776AB" },
  "c++": { Icon: SiCplusplus, color: "#00599C" },
  codeigniter: { Icon: SiCodeigniter, color: "#EF4223" },
  figma: { Icon: SiFigma, color: "#F24E1E" },
  wordpress: { Icon: SiWordpress, color: "#21759B" },
  shopify: { Icon: SiShopify, color: "#95BF47" },
};

function normalizeTechnology(value) {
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

export default function Skills() {
  const { t } = useLanguage();
  // 🔹 Dados estáticos das skills
  const [skills, setSkills] = useState(DEFAULT_SKILLS);
  const [projectTechnologies, setProjectTechnologies] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/skills`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setSkills(data);
        else setSkills(DEFAULT_SKILLS);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`${API_BASE_URL}/projects`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then((projects) => {
        const unique = new Map();
        projects.flatMap((project) => project.techs || [])
          .map(normalizeTechnology)
          .filter((technology) => technology?.name)
          .forEach((technology) => {
            const key = technology.name.toLocaleLowerCase();
            if (!unique.has(key)) unique.set(key, technology);
          });
        setProjectTechnologies([...unique.values()]);
      })
      .catch(() => {});
  }, []);

  // 🔹 Função para renderizar ícones com a cor da própria tecnologia
  const renderIcon = (iconName) => {
    const tech = Icons[iconName];
    if (!tech) return <FaQuestionCircle className="text-4xl text-gray-400" />;
    const { Icon: IconComponent, color } = tech;
    return <IconComponent className="text-4xl" style={{ color }} />;
  };

  // 🔹 Card animado
  const AnimatedSkillCard = ({ children, index }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-50px" });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, x: -50 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{
          duration: 0.6,
          delay: index * 0.2,
          ease: "easeOut",
        }}
        className="text-center"
      >
        {children}
      </motion.div>
    );
  };

  return (
    <section id="skills" className="py-20 bg-gray-900/20">
      <div className="max-w-6xl mx-auto px-6">
        {/* Título */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-white to-[#a78bfa] bg-clip-text text-transparent">
            {t("skills.title")}
          </h2>
          <p className="text-purple-300 max-w-2xl mx-auto">{t("skills.intro")}</p>
        </div>

        {/* Grid de Skills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-10 mt-10">
          {skills.map((skill, index) => {
            const color = Icons[skill.icon]?.color ?? "#8b5cf6";
            return (
              <AnimatedSkillCard key={index} index={index}>
                <div
                  className="w-20 h-20 rounded-lg flex items-center justify-center mx-auto mb-4 border transition-transform duration-300 hover:scale-105"
                  style={{
                    backgroundColor: `${color}1A`, // ~10% opacidade
                    borderColor: `${color}4D`,     // ~30% opacidade
                  }}
                >
                  {renderIcon(skill.icon)}
                </div>
                <div className="text-2xl font-bold mb-1 text-white">{skill.percent}%</div>
                <div className="text-[#a78bfa] text-sm">{skill.name}</div>
              </AnimatedSkillCard>
            );
          })}
        </div>

        {projectTechnologies.length > 0 && (
          <div className="mt-20 border-t border-white/5 pt-10">
            <div className="mb-8 text-center">
              <h3 className="text-xl font-semibold text-white sm:text-2xl">{t("skills.projectTechsTitle")}</h3>
              <p className="mt-2 text-sm text-purple-300">{t("skills.projectTechsIntro")}</p>
            </div>
            <div className="technology-marquee" tabIndex={0} aria-label={projectTechnologies.map((technology) => technology.name).join(", ")}>
              <div className="technology-marquee-track" style={{ animationDuration: `${Math.max(24, projectTechnologies.length * 4)}s` }}>
                {[0, 1].map((copy) => (
                  <div key={copy} className="technology-marquee-group" aria-hidden={copy === 1}>
                    {projectTechnologies.map((technology) => {
                      const icon = technologyIcons[technology.name.toLocaleLowerCase()];
                      const Icon = icon?.Icon || Code2;
                      return (
                        <div key={`${copy}-${technology.name}`} className="technology-marquee-item" title={technology.name}>
                          {technology.iconUrl
                            ? <img src={technology.iconUrl} alt="" className="h-5 w-5 shrink-0 object-contain" />
                            : <Icon size={20} style={{ color: icon?.color || "#a78bfa" }} className="shrink-0" />}
                          <span>{technology.name}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
