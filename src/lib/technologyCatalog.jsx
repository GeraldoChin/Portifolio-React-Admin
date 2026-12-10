import { Code2 } from "lucide-react";
import { FaCss3Alt, FaHtml5, FaNodeJs, FaReact } from "react-icons/fa";
import {
  SiCplusplus,
  SiCodeigniter,
  SiDocker,
  SiFigma,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNestjs,
  SiNextdotjs,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiReact,
  SiShopify,
  SiTailwindcss,
  SiTypescript,
  SiWordpress,
} from "react-icons/si";

export const TECHNOLOGY_OPTIONS = [
  "HTML", "CSS", "JavaScript", "React", "React Native", "Next.js",
  "CodeIgniter", "Python", "C++", "TypeScript", "Node.js", "NestJS",
  "TailwindCSS", "PHP", "MySQL", "MongoDB", "PostgreSQL", "Docker",
  "Figma", "WordPress", "Shopify",
];

const technologyMap = {
  react: { Icon: SiReact, icon: "FaReact", color: "#61DAFB" },
  "react native": { Icon: SiReact, icon: "FaReact", color: "#61DAFB" },
  html: { Icon: FaHtml5, icon: "FaHtml5", color: "#E34F26" },
  html5: { Icon: FaHtml5, icon: "FaHtml5", color: "#E34F26" },
  css: { Icon: FaCss3Alt, icon: "FaCss3Alt", color: "#2965F1" },
  css3: { Icon: FaCss3Alt, icon: "FaCss3Alt", color: "#2965F1" },
  javascript: { Icon: SiJavascript, icon: "SiJavascript", color: "#F7DF1E" },
  js: { Icon: SiJavascript, icon: "SiJavascript", color: "#F7DF1E" },
  typescript: { Icon: SiTypescript, icon: "SiTypescript", color: "#3178C6" },
  "next.js": { Icon: SiNextdotjs, icon: "SiNextdotjs", color: "#FFFFFF" },
  nextjs: { Icon: SiNextdotjs, icon: "SiNextdotjs", color: "#FFFFFF" },
  codeigniter: { Icon: SiCodeigniter, icon: "SiCodeigniter", color: "#EF4223" },
  python: { Icon: SiPython, icon: "SiPython", color: "#3776AB" },
  "c++": { Icon: SiCplusplus, icon: "SiCplusplus", color: "#00599C" },
  "node.js": { Icon: SiNodedotjs, icon: "FaNodeJs", color: "#68A063" },
  nodejs: { Icon: SiNodedotjs, icon: "FaNodeJs", color: "#68A063" },
  nestjs: { Icon: SiNestjs, icon: "SiNestjs", color: "#E0234E" },
  tailwind: { Icon: SiTailwindcss, icon: "SiTailwindcss", color: "#38BDF8" },
  tailwindcss: { Icon: SiTailwindcss, icon: "SiTailwindcss", color: "#38BDF8" },
  php: { Icon: SiPhp, icon: "SiPhp", color: "#8892BF" },
  mysql: { Icon: SiMysql, icon: "SiMysql", color: "#4479A1" },
  mongodb: { Icon: SiMongodb, icon: "SiMongodb", color: "#47A248" },
  postgresql: { Icon: SiPostgresql, icon: "SiPostgresql", color: "#4169E1" },
  docker: { Icon: SiDocker, icon: "SiDocker", color: "#2496ED" },
  figma: { Icon: SiFigma, icon: "SiFigma", color: "#F24E1E" },
  wordpress: { Icon: SiWordpress, icon: "SiWordpress", color: "#21759B" },
  shopify: { Icon: SiShopify, icon: "SiShopify", color: "#95BF47" },
};

const iconMap = {
  FaReact,
  FaHtml5,
  FaCss3Alt,
  FaNodeJs,
  SiCplusplus,
  SiCodeigniter,
  SiDocker,
  SiFigma,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNestjs,
  SiNextdotjs,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiReact,
  SiShopify,
  SiTailwindcss,
  SiTypescript,
  SiWordpress,
};

export function getTechnologyMeta(name, fallbackIcon) {
  const key = typeof name === "string" ? name.trim().toLocaleLowerCase() : "";
  const known = technologyMap[key];
  if (known) return known;
  return {
    Icon: iconMap[fallbackIcon] || Code2,
    icon: fallbackIcon || "Code2",
    color: "#a78bfa",
  };
}
