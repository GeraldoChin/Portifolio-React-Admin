import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import { API_BASE_URL } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";
import { translateContent, translateExperienceTitle } from "../../lib/contentTranslations";
const experienceData = [
  {
    id: 1,
    period: "Jan 2026 - Present",
    title: "Freelance Web Developer",
    company: "Autônomo",
    description:
      "Desenvolvimento de websites e landing pages responsivas utilizando HTML, CSS, JavaScript, Tailwind CSS e React. Integração com APIs REST e versionamento com Git/GitHub."
  },
  {
    id: 2,
    period: "Dec 2025 - Jan 2026",
    title: "Web Developer",
    company: "Universidade Zambeze (CETIC)",
    description:
      "Desenvolvimento de site acadêmico para apoio às atividades institucionais e colaboração com equipe técnica no levantamento de requisitos."
  },
  {
    id: 3,
    period: "Feb 2023 - Jan 2026",
    title: "Projetos Acadêmicos",
    company: "Engenharia Informática",
    description:
      "Desenvolvimento de sistemas acadêmicos, incluindo sistema de cobrança de taxas diárias, uso de Git/GitHub e colaboração em projetos."
  }
];
const educationData = [
  {
    id: 1,
    period: "Jan 2026 - (Em curso)",
    course: "Licenciatura em Engenharia Informática",
    institution: "Universidade Zambeze (UniZambeze)"
  },
  {
    id: 2,
    period: "2023 - 2026",
    course: "Desenvolvimento Web",
    institution: "Universidade Zambeze (CETIC)"
  },
  {
    id: 3,
    period: "2023 - 2024",
    course: "HTML, CSS & Git/GitHub",
    institution: "Curso em Vídeo & Thiago Matos (YouTube)",
  }
];

function AnimatedCard({ children, index }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
      className="group relative min-h-[144px] overflow-hidden rounded-xl border border-[#a78bfa]/15 bg-gradient-to-br from-[#170f22] to-gray-900/80 p-4 backdrop-blur-sm transition-all duration-300 hover:border-[#a78bfa]/45 sm:p-5"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#a78bfa]/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      {children}
    </motion.div>
  );
}

function SectionBlock({ title, items, renderCard }) {
  const { t, language } = useLanguage();
  const translatedTitle = title.includes("Experience")
    ? t("experience.title")
    : t("education.title");
  return (
    <div>
      <h2 className="mb-6 bg-gradient-to-r from-white to-[#a78bfa] bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:mb-7 sm:text-3xl">
        {translatedTitle}
      </h2>
      <div className="flex flex-col gap-4">
        {items.map((item, i) => (
          <AnimatedCard key={item.id} index={i}>
            {renderCard(item, language)}
          </AnimatedCard>
        ))}
      </div>
    </div>
  );
}

export default function Resume() {
  const [experienceItems, setExperienceItems] = useState(experienceData);
  const [educationItems, setEducationItems] = useState(educationData);

  useEffect(() => {
    Promise.all([fetch(`${API_BASE_URL}/experiences`), fetch(`${API_BASE_URL}/education`)]).then(async ([experienceResponse, educationResponse]) => {
      if (experienceResponse.ok) setExperienceItems(await experienceResponse.json());
      if (educationResponse.ok) setEducationItems(await educationResponse.json());
    }).catch(() => {});
  }, []);

  return (
    <section id="resume" className="py-16 sm:py-20 bg-[#0d0b14]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 sm:gap-12 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8">

        {/* ── Experience ── */}
        <SectionBlock
          title="💼 My Experience"
          items={experienceItems}
          renderCard={(item, language) => (
            <div className="min-w-0">
                <span className="mb-3 inline-flex max-w-full rounded-full border border-[#a78bfa]/20 bg-[#a78bfa]/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#c4b5fd] sm:text-[11px]">
                  {translateContent(language, item.period, 1)}
                </span>
                <h3 className="break-words text-base font-bold leading-snug text-white sm:text-lg">
                  {translateExperienceTitle(language, item.title)}
                </h3>
                <h4 className="mt-1 break-words text-sm font-medium text-[#b9a2ff]">
                  {translateContent(language, item.company)}
                </h4>
            </div>
          )}
        />

        {/* ── Education ── */}
        <SectionBlock
          title="🎓 My Education"
          items={educationItems}
          renderCard={(item, language) => (
            <div className="min-w-0">
                <span className="mb-3 inline-flex max-w-full rounded-full border border-[#a78bfa]/20 bg-[#a78bfa]/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#c4b5fd] sm:text-[11px]">
                  {translateContent(language, item.course, 1)}
                </span>
                <h3 className="break-words text-base font-bold leading-snug text-white sm:text-lg">
                  {translateContent(language, item.course)}
                </h3>
                <h4 className="mt-1 break-words text-sm font-medium text-[#b9a2ff]">
                  {item.institution}
                </h4>
            </div>
          )}
        />

      </div>
    </section>
  );
}
