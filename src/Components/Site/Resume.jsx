import { motion } from "framer-motion";
import {
  FaBriefcase,
  FaGraduationCap,
  FaDownload,
  FaCode,
  FaServer,
  FaPalette,
  FaTools,
  FaExternalLinkAlt,
} from "react-icons/fa";

import Navbar from "./Navbar";
import Footer from "./Footer";
import { useLanguage } from "../../lib/LanguageContext";
import { translateContent, translateResume } from "../../lib/contentTranslations";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.11 } } };
const experience = [
  {
    role:    "Frontend Developer",
    company: "Freelance",
    period:  "2026 â€” Atual",
    type:    "Remoto",
    desc:    "Desenvolvimento de websites e landing pages responsivas utilizando React, Tailwind CSS e JavaScript. IntegraÃ§Ã£o com APIs REST e versionamento com Git/GitHub.",
    tags:    ["React", "JavaScript", "TailwindCSS", "Git"],
  },
  {
    role:    "Web Developer",
    company: "Universidade Zambeze (CETIC)",
    period:  "Dec 2025 â€” Jan 2026",
    type:    "Presencial",
    desc:    "Desenvolvimento de site acadÃ©mico para apoio institucional, incluindo levantamento de requisitos e colaboraÃ§Ã£o com equipa tÃ©cnica.",
    tags:    ["HTML", "CSS", "JavaScript", "React", "TailwindCSS", "Git", "GitHub"],
  },
  {
    role:    "Student Developer",
    company: "Projetos AcadÃªmicos",
    period:  "2023 â€” 2026",
    type:    "AcadÃªmico",
    desc:    "Desenvolvimento de projetos como sistema de cobranÃ§a de taxas diÃ¡rias, com versionamento em Git/GitHub e aplicaÃ§Ã£o de conceitos de engenharia de software.",
    tags:    ["JavaScript", "Git", "MySQL", "Node.js", "Express", "React", "TailwindCSS"],
  },
];const education = [
  {
    degree: "Licenciatura em Engenharia InformÃ¡tica",
    school: "Universidade Zambeze (UniZambeze)",
    period: "2026 â€” (Em curso)",
    desc:   "FormaÃ§Ã£o em desenvolvimento de software, engenharia de sistemas e trabalho em equipe com foco em aplicaÃ§Ãµes web.",
  },
  {
    degree: "Desenvolvimento Web",
    school: "Universidade Zambeze (CETIC)",
    period: "2023 â€” 2026",
    desc:   "Aprendizagem prÃ¡tica em desenvolvimento de websites, integraÃ§Ã£o de APIs e versionamento com Git.",
  },
  {
    degree: "Front-End Development (React & JavaScript)",
    school: "FormaÃ§Ã£o Autodidata & Cursos Online",
    period: "2024 â€” 2025",
    desc:   "Estudo de React.js, JavaScript moderno (ES6+) e construÃ§Ã£o de interfaces responsivas com Tailwind CSS.",
  },
];

const skillGroups = [
  {
    icon:   <FaCode />,
    label:  "Frontend",
    skills: ["React", "JavaScript (ES6+)", "TailwindCSS", "HTML5", "CSS3"],
  },
  {
    icon:   <FaServer />,
    label:  "Backend (BÃ¡sico)",
    skills: ["Node.js", "MySQL", "REST APIs"],
  },
  {
    icon:   <FaPalette />,
    label:  "UI & Web Design",
    skills: ["Responsive Design", "UI BÃ¡sico", "ComponentizaÃ§Ã£o"],
  },
  {
    icon:   <FaTools />,
    label:  "Ferramentas",
    skills: ["Git", "GitHub", "VS Code", "NPM"],
  },
];

const certifications = [
  { name: "HTML & CSS",        issuer: "Curso em VÃ­deo", year: "" },
  { name: "Git & GitHub",      issuer: "Tiago Matos",    year: "" },
  { name: "English Intermediate", issuer: "ABC Fluente", year: "" },
];
function SectionLabel({ children }) {
  const { t } = useLanguage();
  const label = String(children);
  const key = label.includes("Percurso") || label.includes("Exper")
    ? "resume.experience"
    : label.includes("Forma") || label.includes("Educa")
      ? "resume.education"
      : label.includes("Certifica")
        ? "resume.certifications"
        : label.includes("Compet") || label.includes("Stack")
          ? "resume.skills"
          : "resume.label";
  return (
    <div className="flex items-center gap-3 mb-2">
      <div className="w-6 h-px bg-[#a78bfa]" />
      <span className="text-[#a78bfa] text-[10px] tracking-[0.22em] uppercase font-semibold">
        {t(key)}
      </span>
    </div>
  );
}

function SectionTitle({ children }) {
  const { t } = useLanguage();
  const label = String(children);
  const key = label.includes("Exper")
    ? "resume.experience"
    : label.includes("Educa")
      ? "resume.education"
      : label.includes("Certif")
        ? "resume.certifications"
        : label.includes("Stack")
          ? "resume.skills"
          : null;
  return (
    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 sm:mb-8 bg-gradient-to-r from-white to-[#a78bfa] bg-clip-text text-transparent">
      {key ? t(key) : children}
    </h2>
  );
}

export default function ResumePage() {
  const { t, language } = useLanguage();
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black text-white overflow-x-hidden">

      {/* Background glows */}
      <div className="fixed top-[-100px] right-[-100px] w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-purple-600/10 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="fixed bottom-[-60px] left-[-80px] w-[250px] sm:w-[400px] h-[250px] sm:h-[400px] bg-purple-800/10 rounded-full blur-[110px] pointer-events-none z-0" />
      <div className="fixed top-[50%] right-[15%] w-[180px] sm:w-[280px] h-[180px] sm:h-[280px] bg-purple-500/5 rounded-full blur-[90px] pointer-events-none z-0" />

      <Navbar />

      <main className="flex-1 relative z-10 px-4 sm:px-6 lg:px-8 py-16 sm:py-20 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col gap-16 sm:gap-20 lg:gap-24">

          {/* â”€â”€ HEADER â”€â”€ */}
          <motion.section
            variants={stagger}
            initial="hidden"
            animate="show"
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 sm:gap-8 pb-8 sm:pb-10 border-b border-purple-900/40"
          >
            <div className="min-w-0">
              <motion.div variants={fadeUp}>
                <SectionLabel>CurrÃ­culo</SectionLabel>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mt-2"
              >
                Geraldo Chin
                <span className="block text-lg sm:text-xl md:text-2xl font-normal mt-2 bg-gradient-to-r from-white to-[#a78bfa] bg-clip-text text-transparent">
                  Full Stack Developer
                </span>
              </motion.h1>

              <motion.div
                variants={fadeUp}
                className="flex flex-wrap gap-2 sm:gap-4 mt-4 sm:mt-5 text-xs sm:text-sm text-gray-500"
              >
                {["ðŸ“ DisponÃ­vel remotamente", "âœ‰ï¸ geeraldochin@gmail.com", "ðŸŒ geraldochin.dev"].map(i => (
                  <span key={i}>{translateContent(language, i)}</span>
                ))}
              </motion.div>
            </div>

            <motion.a
              variants={fadeUp}
              href="/cv.pdf"
              download
              whileHover={{ scale: 1.05 }}
              className="flex-shrink-0 self-start sm:self-auto flex items-center gap-2 bg-gradient-to-r from-[#a78bfa] to-[#6b3ff0] hover:opacity-90 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full font-semibold text-sm transition-all hover:shadow-[0_0_24px_rgba(167,139,250,0.4)]"
            >
              <FaDownload size={12} />
              {t("resume.download")}
            </motion.a>
          </motion.section>

          {/* â”€â”€ EXPERIENCE + EDUCATION â”€â”€ */}
          {/* Em mobile/tablet: coluna Ãºnica; em lg+: duas colunas */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-16 items-start">

            {/* EXPERIENCE */}
            <motion.section
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
            >
              <motion.div variants={fadeUp}><SectionLabel>Percurso profissional</SectionLabel></motion.div>
              <motion.div variants={fadeUp}><SectionTitle>ExperiÃªncia</SectionTitle></motion.div>

              <div className="relative flex flex-col gap-0">
                <div className="absolute left-[17px] top-3 bottom-3 w-px bg-purple-900/50" />

                {experience.map((exp, i) => (
                  <motion.div key={i} variants={fadeUp} className="group relative pl-10 sm:pl-12 pb-8 sm:pb-10 last:pb-0">
                    <div className="absolute left-0 top-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-purple-900 bg-gray-950 flex items-center justify-center text-[#a78bfa] text-xs sm:text-sm group-hover:border-[#a78bfa]/50 transition-colors">
                      <FaBriefcase />
                    </div>

                    <div className="bg-gray-900/50 border border-purple-900/30 rounded-2xl p-4 sm:p-6 hover:border-[#a78bfa]/30 transition-all duration-300 group-hover:bg-gray-900/80">
                      {/* CabeÃ§alho do card â€” empilha em mobile */}
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                        <div>
                          <h3 className="text-white font-semibold text-sm sm:text-base">{translateResume(language, "experience", i, 0, exp.role)}</h3>
                          <p className="text-[#a78bfa] text-xs sm:text-sm font-medium">{translateResume(language, "experience", i, 1, exp.company)}</p>
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 flex-shrink-0">
                          <span className="text-[10px] text-[#a78bfa] uppercase tracking-widest bg-[#a78bfa]/10 px-2 py-0.5 rounded-full border border-[#a78bfa]/20">
                            {translateResume(language, "experience", i, 2, exp.period)}
                          </span>
                          <span className="text-[10px] text-gray-600 uppercase tracking-wider">{translateResume(language, "experience", i, 3, exp.type)}</span>
                        </div>
                      </div>

                      <p className="text-gray-400 text-xs sm:text-sm leading-relaxed mb-3 sm:mb-4">{translateResume(language, "experience", i, 4, exp.desc)}</p>

                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {exp.tags.map(t => (
                          <span key={t} className="text-[10px] sm:text-[11px] text-[#a78bfa] bg-[#a78bfa]/10 border border-[#a78bfa]/20 px-2 sm:px-2.5 py-0.5 rounded-full">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>

            {/* RIGHT COL: Education + Certifications */}
            <div className="flex flex-col gap-10 sm:gap-14">

              {/* EDUCATION */}
              <motion.section
                variants={stagger}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
              >
                <motion.div variants={fadeUp}><SectionLabel>FormaÃ§Ã£o</SectionLabel></motion.div>
                <motion.div variants={fadeUp}><SectionTitle>EducaÃ§Ã£o</SectionTitle></motion.div>

                <div className="relative flex flex-col gap-0">
                  <div className="absolute left-[17px] top-3 bottom-3 w-px bg-purple-900/50" />

                  {education.map((edu, i) => (
                    <motion.div key={i} variants={fadeUp} className="group relative pl-10 sm:pl-12 pb-6 sm:pb-8 last:pb-0">
                      <div className="absolute left-0 top-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-purple-900 bg-gray-950 flex items-center justify-center text-[#a78bfa] text-xs sm:text-sm group-hover:border-[#a78bfa]/50 transition-colors">
                        <FaGraduationCap />
                      </div>

                      <div className="bg-gray-900/50 border border-purple-900/30 rounded-2xl p-4 sm:p-5 hover:border-[#a78bfa]/30 transition-all duration-300">
                        {/* CabeÃ§alho â€” empilha em mobile */}
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                          <h3 className="text-white font-semibold text-xs sm:text-sm leading-snug">{translateResume(language, "education", i, 0, edu.degree)}</h3>
                          <span className="self-start text-[10px] text-[#a78bfa] uppercase tracking-widest bg-[#a78bfa]/10 px-2 py-0.5 rounded-full border border-[#a78bfa]/20 flex-shrink-0">
                            {translateResume(language, "education", i, 1, edu.period)}
                          </span>
                        </div>
                        <p className="text-[#a78bfa] text-xs font-medium mb-1.5">{edu.school}</p>
                        <p className="text-gray-500 text-xs leading-relaxed">{translateResume(language, "education", i, 2, edu.desc)}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.section>

              {/* CERTIFICATIONS */}
              <motion.section
                variants={stagger}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
              >
                <motion.div variants={fadeUp}><SectionLabel>CertificaÃ§Ãµes</SectionLabel></motion.div>
                <motion.div variants={fadeUp}><SectionTitle>Certificados</SectionTitle></motion.div>

                <div className="flex flex-col gap-2 sm:gap-3">
                  {certifications.map((cert, i) => (
                    <motion.div
                      key={i}
                      variants={fadeUp}
                      whileHover={{ x: 4 }}
                      className="group flex items-center justify-between gap-3 sm:gap-4 bg-gray-900/50 border border-purple-900/30 rounded-xl px-4 sm:px-5 py-3 sm:py-4 hover:border-[#a78bfa]/40 transition-all cursor-default"
                    >
                      <div className="min-w-0">
                        <p className="text-white text-xs sm:text-sm font-medium truncate">{cert.name}</p>
                        <p className="text-gray-500 text-xs mt-0.5 truncate">{cert.issuer}</p>
                      </div>
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                        <span className="text-[10px] text-[#a78bfa] bg-[#a78bfa]/10 border border-[#a78bfa]/20 px-2 py-0.5 rounded-full">
                          {cert.year}
                        </span>
                        <FaExternalLinkAlt className="text-purple-900 group-hover:text-[#a78bfa] transition-colors text-xs" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.section>

            </div>
          </div>

          {/* â”€â”€ SKILLS GRID â”€â”€ */}
          <motion.section
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeUp}><SectionLabel>CompetÃªncias</SectionLabel></motion.div>
            <motion.div variants={fadeUp}><SectionTitle>Stack tÃ©cnica</SectionTitle></motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {skillGroups.map((group, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="group bg-gray-900/50 border border-purple-900/30 rounded-2xl p-5 sm:p-6 hover:border-[#a78bfa]/40 transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4 sm:mb-5">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#a78bfa]/10 border border-[#a78bfa]/20 flex items-center justify-center text-[#a78bfa] text-sm group-hover:bg-[#a78bfa]/20 transition-colors">
                      {group.icon}
                    </div>
                    <span className="text-white font-semibold text-sm">{translateContent(language, group.label)}</span>
                  </div>

                  <div className="flex flex-col gap-1.5 sm:gap-2">
                    {group.skills.map(skill => (
                      <div key={skill} className="flex items-center gap-2 text-gray-400 text-xs sm:text-sm">
                        <div className="w-1 h-1 rounded-full bg-[#a78bfa]/60 flex-shrink-0" />
                        {translateContent(language, skill)}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* â”€â”€ CTA STRIP â”€â”€ */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative rounded-2xl border border-[#a78bfa]/20 bg-gray-900/50 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#a78bfa]/10 via-transparent to-[#6b3ff0]/5 pointer-events-none" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-[#a78bfa]/40 to-transparent" />

            <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 sm:gap-6 p-6 sm:p-8 lg:p-10">
              <div>
                <p className="text-white font-semibold text-base sm:text-lg mb-1">Tens um projeto em mente?</p>
                <p className="text-gray-500 text-xs sm:text-sm">Estou disponÃ­vel para novos desafios â€” vamos criar algo juntos.</p>
              </div>
              <div className="flex flex-wrap gap-2 sm:gap-3 flex-shrink-0">
                <a
                  href="/cv.pdf"
                  download
                  className="flex items-center gap-2 border border-[#a78bfa]/30 hover:border-[#a78bfa] text-gray-300 hover:text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all"
                >
                  <FaDownload size={11} />
                  CV em PDF
                </a>
                <a
                  href="/#contact"
                  className="flex items-center gap-2 bg-gradient-to-r from-[#a78bfa] to-[#6b3ff0] hover:opacity-90 px-5 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all hover:shadow-[0_0_24px_rgba(167,139,250,0.35)]"
                >
                  Contactar
                </a>
              </div>
            </div>
          </motion.section>

        </div>
      </main>

      <Footer />
    </div>
  );
}
