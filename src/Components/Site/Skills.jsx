import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import { API_BASE_URL } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";
import { getTechnologyMeta } from "../../lib/technologyCatalog";

const DEFAULT_SKILLS = [
  { name: "React", icon: "FaReact", percent: 50, placement: "static" },
  { name: "HTML5", icon: "FaHtml5", percent: 85, placement: "static" },
  { name: "CSS3", icon: "FaCss3Alt", percent: 65, placement: "static" },
  { name: "TailwindCSS", icon: "SiTailwindcss", percent: 85, placement: "static" },
  { name: "JavaScript", icon: "SiJavascript", percent: 40, placement: "static" },
  { name: "Node.js", icon: "FaNodeJs", percent: 40, placement: "static" },
];
export default function Skills() {
  const { t } = useLanguage();
  const [skills, setSkills] = useState(DEFAULT_SKILLS);

  useEffect(() => {
    fetch(`${API_BASE_URL}/skills`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then((data) => {
        setSkills(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
  }, []);

  const staticSkills = skills.filter((skill) => skill.placement !== "marquee");
  const movingSkills = skills.filter((skill) => skill.placement === "marquee");

  const renderIcon = (skill, size = 32) => {
    if (skill.iconUrl) return <img src={skill.iconUrl} alt="" style={{ width: size, height: size }} className="shrink-0 object-contain" />;
    const { Icon, color } = getTechnologyMeta(skill.name, skill.icon);
    return <Icon size={size} style={{ color }} className="shrink-0" />;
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

        {/* Grelha estática */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-10 mt-10">
          {staticSkills.map((skill, index) => {
            const { color } = getTechnologyMeta(skill.name, skill.icon);
            return (
              <AnimatedSkillCard key={skill.id || `${skill.name}-${index}`} index={index}>
                <div
                  className="w-20 h-20 rounded-lg flex items-center justify-center mx-auto mb-4 border transition-transform duration-300 hover:scale-105"
                  style={{ backgroundColor: `${color}1A`, borderColor: `${color}4D` }}
                >
                  {renderIcon(skill, 36)}
                </div>
                {Number.isFinite(Number(skill.percent)) && <div className="text-2xl font-bold mb-1 text-white">{skill.percent}%</div>}
                <div className="text-[#a78bfa] text-sm">{skill.name}</div>
              </AnimatedSkillCard>
            );
          })}
        </div>

        {movingSkills.length > 0 && (
          <div className="mt-20 border-t border-white/5 pt-10">
            <div className="mb-8 text-center">
              <h3 className="text-xl font-semibold text-white sm:text-2xl">{t("skills.projectTechsTitle")}</h3>
              <p className="mt-2 text-sm text-purple-300">{t("skills.projectTechsIntro")}</p>
            </div>
            <div className="technology-marquee" tabIndex={0} aria-label={movingSkills.map((skill) => skill.name).join(", ")}>
              <div className="technology-marquee-track" style={{ animationDuration: `${Math.max(24, movingSkills.length * 4)}s` }}>
                {[0, 1].map((copy) => (
                  <div key={copy} className="technology-marquee-group" aria-hidden={copy === 1}>
                    {movingSkills.map((skill, index) => (
                      <div key={`${copy}-${skill.id || skill.name}-${index}`} className="technology-marquee-item" title={skill.name}>
                        {renderIcon(skill, 20)}
                        <span>{skill.name}</span>
                      </div>
                    ))}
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
