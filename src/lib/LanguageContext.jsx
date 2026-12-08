import { createContext, useContext, useEffect, useMemo, useState } from "react";

const translations = {
  en: {
    "nav.home": "Home", "nav.about": "About", "nav.services": "Services", "nav.resume": "Resume", "nav.contact": "Contact", "nav.hire": "Hire Me", "nav.language": "Language",
    "hero.greeting": "Hi, I'm Geraldo Chin", "hero.description": "I'm a Full Stack developer helping businesses and entrepreneurs build websites, mobile apps, and custom systems. I use modern technologies to create secure, fast, and scalable solutions that turn challenges into real results.", "hero.download": "Download CV", "hero.available": "Available", "hero.developer": "Web Developer +", "hero.designer": "UX Designer",
    "stats.years": "Years of learning", "stats.projects": "Projects", "stats.tech": "Technologies", "stats.dedication": "Commitment",
    "services.title": "My Quality Services", "services.intro": "I turn your ideas and goals into a unique web project that inspires you and your customers.",
    "works.title": "My Recent Work", "works.intro": "A selection of projects built with care, creativity, and modern technology.", "works.all": "All", "works.details": "View details", "works.live": "Live project", "works.code": "Source code", "works.featured": "Featured projects", "works.category": "Projects: {category}", "works.catalogIntro": "Explore the featured projects on the home page, or choose a category to see more.", "works.categoryIntro": "Explore all projects in the {category} category.", "works.empty": "No projects found", "works.explore": "See all",
    "experience.title": "My Experience", "education.title": "My Education",
    "skills.title": "My Skills", "skills.intro": "Technologies and tools I use to build digital experiences.", "skills.projectTechsTitle": "Technologies used in my projects", "skills.projectTechsIntro": "A closer look at the tools behind my work.",
    "testimonials.title": "My Clients' Stories", "testimonials.intro": "Helping people and businesses begin a new digital journey through my work.",
    "blogs.title": "Recent Blogs", "blogs.intro": "Ideas, lessons, and practical notes from my work in technology.", "blogs.read": "Read article", "blogs.close": "Close article", "blogs.minutes": "min read", "blogs.back": "Back to all articles",
    "contact.title": "Let's work together!", "contact.intro": "I build simple, modern, and effective digital solutions. I enjoy turning ideas into useful digital experiences.", "contact.phone": "Call me", "contact.email": "Email", "contact.address": "Location", "contact.name": "Name", "contact.subject": "Subject", "contact.message": "Message", "contact.send": "Send message", "contact.sending": "Sending...", "contact.success": "Message sent successfully. Thank you for reaching out!", "contact.error": "Could not send your message. Please try again.",
    "footer.rights": "All rights reserved.",
    "about.eyebrow": "A little about me", "about.title": "About me", "about.contact": "Get in touch", "about.skills": "Skills", "about.journey": "My journey", "about.cta": "Let's build something together", "about.heroLabel": "Full Stack Developer · Portfolio", "about.greeting": "Hello, I'm", "about.role": "Full Stack Developer", "about.bio": "I build modern, fast, and scalable applications, from design to deployment, with close attention to detail.", "about.available": "Available remotely · Open to new projects", "about.download": "Download CV", "about.stack": "Technical stack", "about.tools": "Tools I use every day to build solid products, from front end to back end.", "about.path": "The path that brought me here.", "about.principle": "Development principle", "about.quote": "Quality code is not just code a computer can run — it is code people can understand.", "about.question": "Have a project in mind?", "about.talk": "Let's talk",
    "resume.label": "Resume", "resume.experience": "Experience", "resume.education": "Education", "resume.skills": "Skills", "resume.certifications": "Certifications", "resume.download": "Download PDF", "resume.contact": "Let's talk",
    "hire.eyebrow": "Available for work", "hire.title1": "Let's build", "hire.title2": "something", "hire.title3": "great", "hire.collaborate": "Let's collaborate!", "hire.formTitle": "Send a message", "hire.name": "Your name", "hire.email": "Your email", "hire.project": "Project details", "hire.attachments": "Attachments", "hire.attachHint": "Click to attach files...", "hire.submit": "Send hire request", "hire.sent": "Message sent!", "hire.sentCopy": "I'll get back to you soon.",
  },
  pt: {
    "nav.home": "Início", "nav.about": "Sobre", "nav.services": "Serviços", "nav.resume": "Currículo", "nav.contact": "Contacto", "nav.hire": "Contrate-me", "nav.language": "Idioma",
    "hero.greeting": "Olá, chamo-me Geraldo Chin", "hero.description": "Sou desenvolvedor Full Stack e ajudo empresas e empreendedores a criar websites, aplicações móveis e sistemas personalizados. Utilizo tecnologias modernas para desenvolver soluções seguras, rápidas e escaláveis, transformando desafios em resultados concretos.", "hero.download": "Baixar CV", "hero.available": "Disponível", "hero.developer": "Desenvolvedor Web +", "hero.designer": "Designer UX",
    "stats.years": "Anos de estudo", "stats.projects": "Projetos", "stats.tech": "Tecnologias", "stats.dedication": "Dedicação",
    "services.title": "Meus serviços de qualidade", "services.intro": "Transformo as suas ideias e os seus objetivos num projeto web único, que inspira você e os seus clientes.",
    "works.title": "Meus trabalhos recentes", "works.intro": "Uma seleção de projetos feitos com cuidado, criatividade e tecnologia moderna.", "works.all": "Todos", "works.details": "Ver detalhes", "works.live": "Ver projeto", "works.code": "Código-fonte", "works.featured": "Projetos em destaque", "works.category": "Projetos: {category}", "works.catalogIntro": "Explore os projetos em destaque na página inicial ou escolha uma categoria para ver mais.", "works.categoryIntro": "Explore todos os projetos da categoria {category}.", "works.empty": "Nenhum projeto encontrado", "works.explore": "Ver todos",
    "experience.title": "Minha experiência", "education.title": "Minha educação",
    "skills.title": "Minhas competências", "skills.intro": "Tecnologias e ferramentas que utilizo para criar experiências digitais.", "skills.projectTechsTitle": "Tecnologias usadas nos meus projetos", "skills.projectTechsIntro": "Uma visão das ferramentas por trás do meu trabalho.",
    "testimonials.title": "Histórias dos meus clientes", "testimonials.intro": "Ajudo pessoas e empresas a iniciar uma nova jornada digital através do meu trabalho.",
    "blogs.title": "Artigos recentes", "blogs.intro": "Ideias, aprendizagens e notas práticas sobre tecnologia.", "blogs.read": "Ler artigo", "blogs.close": "Fechar artigo", "blogs.minutes": "min de leitura", "blogs.back": "Voltar aos artigos",
    "contact.title": "Vamos trabalhar juntos!", "contact.intro": "Crio soluções digitais simples, modernas e eficientes. Gosto de transformar ideias em experiências digitais úteis.", "contact.phone": "Telefone", "contact.email": "Email", "contact.address": "Endereço", "contact.name": "Nome", "contact.subject": "Assunto", "contact.message": "Mensagem", "contact.send": "Enviar mensagem", "contact.sending": "A enviar...", "contact.success": "Mensagem enviada com sucesso. Obrigado pelo contacto!", "contact.error": "Não foi possível enviar a mensagem. Tente novamente.",
    "footer.rights": "Todos os direitos reservados.",
    "about.eyebrow": "Um pouco sobre mim", "about.title": "Sobre mim", "about.contact": "Entre em contacto", "about.skills": "Competências", "about.journey": "A minha jornada", "about.cta": "Vamos construir algo juntos", "about.heroLabel": "Desenvolvedor Full Stack · Portfólio", "about.greeting": "Olá, eu sou", "about.role": "Desenvolvedor Full Stack", "about.bio": "Desenvolvo aplicações modernas, rápidas e escaláveis, do design à publicação, com atenção especial aos detalhes.", "about.available": "Disponível remotamente · Aberto a novos projetos", "about.download": "Baixar CV", "about.stack": "Stack técnica", "about.tools": "Ferramentas que uso diariamente para criar produtos sólidos, do front-end ao back-end.", "about.path": "O caminho que me trouxe até aqui.", "about.principle": "Princípio de desenvolvimento", "about.quote": "Código de qualidade não é apenas aquele que o computador executa — é aquele que as pessoas conseguem compreender.", "about.question": "Tem um projeto em mente?", "about.talk": "Vamos conversar",
    "resume.label": "Currículo", "resume.experience": "Experiência", "resume.education": "Educação", "resume.skills": "Competências", "resume.certifications": "Certificados", "resume.download": "Baixar PDF", "resume.contact": "Vamos conversar",
    "hire.eyebrow": "Disponível para trabalhar", "hire.title1": "Vamos criar", "hire.title2": "algo", "hire.title3": "incrível", "hire.collaborate": "Vamos colaborar!", "hire.formTitle": "Envie uma mensagem", "hire.name": "O seu nome", "hire.email": "O seu email", "hire.project": "Detalhes do projeto", "hire.attachments": "Anexos", "hire.attachHint": "Clique para anexar ficheiros...", "hire.submit": "Enviar pedido de contacto", "hire.sent": "Mensagem enviada!", "hire.sentCopy": "Entrarei em contacto em breve.",
  },
  es: {
    "nav.home": "Inicio", "nav.about": "Sobre mí", "nav.services": "Servicios", "nav.resume": "Currículum", "nav.contact": "Contacto", "nav.hire": "Contrátame", "nav.language": "Idioma",
    "hero.greeting": "Hola, soy Geraldo Chin", "hero.description": "Soy desarrollador Full Stack y ayudo a empresas y emprendedores a crear sitios web, aplicaciones móviles y sistemas personalizados. Utilizo tecnologías modernas para crear soluciones seguras, rápidas y escalables que convierten retos en resultados concretos.", "hero.download": "Descargar CV", "hero.available": "Disponible", "hero.developer": "Desarrollador Web +", "hero.designer": "Diseñador UX",
    "stats.years": "Años de aprendizaje", "stats.projects": "Proyectos", "stats.tech": "Tecnologías", "stats.dedication": "Dedicación",
    "services.title": "Mis servicios de calidad", "services.intro": "Convierto tus ideas y objetivos en un proyecto web único que te inspira a ti y a tus clientes.",
    "works.title": "Mis trabajos recientes", "works.intro": "Una selección de proyectos creados con cuidado, creatividad y tecnología moderna.", "works.all": "Todos", "works.details": "Ver detalles", "works.live": "Ver proyecto", "works.code": "Código fuente", "works.featured": "Proyectos destacados", "works.category": "Proyectos: {category}", "works.catalogIntro": "Explora los proyectos destacados de la página de inicio o elige una categoría para ver más.", "works.categoryIntro": "Explora todos los proyectos de la categoría {category}.", "works.empty": "No se encontraron proyectos", "works.explore": "Ver todos",
    "experience.title": "Mi experiencia", "education.title": "Mi formación",
    "skills.title": "Mis habilidades", "skills.intro": "Tecnologías y herramientas que utilizo para crear experiencias digitales.", "skills.projectTechsTitle": "Tecnologías utilizadas en mis proyectos", "skills.projectTechsIntro": "Un vistazo a las herramientas detrás de mi trabajo.",
    "testimonials.title": "Historias de mis clientes", "testimonials.intro": "Ayudo a personas y empresas a iniciar una nueva etapa digital con mi trabajo.",
    "blogs.title": "Artículos recientes", "blogs.intro": "Ideas, aprendizajes y notas prácticas sobre tecnología.", "blogs.read": "Leer artículo", "blogs.close": "Cerrar artículo", "blogs.minutes": "min de lectura", "blogs.back": "Volver a los artículos",
    "contact.title": "¡Trabajemos juntos!", "contact.intro": "Creo soluciones digitales sencillas, modernas y eficaces. Me gusta convertir ideas en experiencias digitales útiles.", "contact.phone": "Teléfono", "contact.email": "Correo", "contact.address": "Ubicación", "contact.name": "Nombre", "contact.subject": "Asunto", "contact.message": "Mensaje", "contact.send": "Enviar mensaje", "contact.sending": "Enviando...", "contact.success": "Mensaje enviado. ¡Gracias por contactarme!", "contact.error": "No se pudo enviar el mensaje. Inténtalo de nuevo.",
    "footer.rights": "Todos los derechos reservados.",
    "about.eyebrow": "Un poco sobre mí", "about.title": "Sobre mí", "about.contact": "Ponte en contacto", "about.skills": "Habilidades", "about.journey": "Mi trayectoria", "about.cta": "Construyamos algo juntos", "about.heroLabel": "Desarrollador Full Stack · Portafolio", "about.greeting": "Hola, soy", "about.role": "Desarrollador Full Stack", "about.bio": "Desarrollo aplicaciones modernas, rápidas y escalables, desde el diseño hasta la publicación, cuidando cada detalle.", "about.available": "Disponible en remoto · Abierto a nuevos proyectos", "about.download": "Descargar CV", "about.stack": "Tecnologías", "about.tools": "Herramientas que uso a diario para crear productos sólidos, de principio a fin.", "about.path": "El camino que me ha traído hasta aquí.", "about.principle": "Principio de desarrollo", "about.quote": "El código de calidad no es solo el que puede ejecutar un ordenador, sino el que las personas pueden entender.", "about.question": "¿Tienes un proyecto en mente?", "about.talk": "Hablemos",
    "resume.label": "Currículum", "resume.experience": "Experiencia", "resume.education": "Formación", "resume.skills": "Habilidades", "resume.certifications": "Certificaciones", "resume.download": "Descargar PDF", "resume.contact": "Hablemos",
    "hire.eyebrow": "Disponible para trabajar", "hire.title1": "Creemos", "hire.title2": "algo", "hire.title3": "increíble", "hire.collaborate": "¡Colaboremos!", "hire.formTitle": "Envíame un mensaje", "hire.name": "Tu nombre", "hire.email": "Tu correo", "hire.project": "Detalles del proyecto", "hire.attachments": "Archivos adjuntos", "hire.attachHint": "Haz clic para adjuntar archivos...", "hire.submit": "Enviar solicitud", "hire.sent": "¡Mensaje enviado!", "hire.sentCopy": "Te responderé pronto.",
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem("portfolio_language");
      return saved && translations[saved] ? saved : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem("portfolio_language", language); } catch { /* Storage may be disabled. */ }
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key, params = {}) => Object.entries(params).reduce(
      (value, [name, replacement]) => value.replaceAll(`{${name}}`, replacement),
      translations[language][key] || translations.en[key] || key,
    ),
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
