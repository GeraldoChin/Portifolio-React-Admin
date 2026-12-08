import { useState, useEffect } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../../lib/LanguageContext";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();

  const navItems = [
    { key: "nav.home", href: "#home", type: "scroll" },
    { key: "nav.about", href: "/about", type: "route" },
    { key: "nav.services", href: "#service", type: "scroll" },
    { key: "nav.resume", href: "/resume", type: "route" },
    { key: "nav.contact", href: "#contact", type: "scroll" },
  ];

  const languageOptions = (
    <select
      value={language}
      onChange={(event) => setLanguage(event.target.value)}
      aria-label={t("nav.language")}
      className="cursor-pointer rounded-full border border-white/15 bg-gray-900 px-2.5 py-2 text-xs font-semibold text-white outline-none transition hover:border-violet-400 focus:ring-2 focus:ring-violet-400 sm:px-3"
    >
      <option value="en">EN</option>
      <option value="es">ES</option>
      <option value="pt">PT</option>
    </select>
  );

  // Remove o link da página atual (para rotas)
  const filteredNavItems = navItems.filter(item => {
    if (item.type === "route" && item.href === location.pathname) return false;
    return true;
  });

  // Mostrar navbar quando o mouse está no topo
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (e.clientY < 50) setShowNavbar(true);
    };

    const handleScroll = () => {
      if (window.scrollY > lastScrollY) setShowNavbar(false);
      else setShowNavbar(true);
      setLastScrollY(window.scrollY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [lastScrollY]);

  const handleClick = (item) => {
    setMenuOpen(false);

    if (item.type === "scroll") {
      if (location.pathname === "/") {
        const section = document.querySelector(item.href);
        if (section) section.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate("/", { state: { scrollTo: item.href } });
      }
    } else if (item.type === "route") {
      navigate(item.href);
    }
  };

  // Definir cor do navbar conforme a página
  const headerBg = (location.pathname === "/resume" || location.pathname === "/hireme")
    ? "bg-gray-900"
    : "bg-gray-950";

  return (
    <AnimatePresence>
      {showNavbar && (
        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          exit={{ y: -100 }}
          transition={{ duration: 0.3 }}
          className={`fixed top-0 left-0 w-full z-50 ${headerBg} backdrop-blur shadow-md transition-colors`}
        >
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <button type="button" aria-label={t("nav.home")} onClick={() => navigate("/")} className="flex items-center gap-3 border-0 bg-transparent p-0 text-lg font-bold text-white">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-purple-600 text-2xl">
                G
              </div>
              <span>Geraldo Chin</span>
            </button>

            <ul className="hidden md:flex items-center gap-8">
              {filteredNavItems.map((item) => (
                <li key={item.key}>
                  <button
                    onClick={() => handleClick(item)}
                    className="text-white text-sm hover:text-purple-400 transition"
                  >
                    {t(item.key)}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate("/hireme")}
                  className="cursor-pointer rounded-full border border-white/15 bg-gray-900 px-3 py-2 text-xs font-semibold text-white outline-none transition hover:border-violet-400 focus:ring-2 focus:ring-violet-400"
                >
                  {t("nav.hire")}
                </button>
              </li>
              <li className="flex items-center" title={t("nav.language")}>
                {languageOptions}
              </li>
            </ul>

            <div className="flex items-center gap-2 md:hidden">
              <div title={t("nav.language")}>
                {languageOptions}
              </div>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="text-white text-2xl"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
              >
                {menuOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>
          </div>

          {/* Menu mobile */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={`md:hidden overflow-hidden ${headerBg}`}
              >
                <ul className="flex flex-col gap-4 px-6 py-4">
                  {filteredNavItems.map((item) => (
                    <li key={item.key}>
                      <button
                        onClick={() => handleClick(item)}
                        className="text-white text-lg hover:text-purple-400 transition block text-left w-full"
                      >
                        {t(item.key)}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      onClick={() => navigate("/hireme")}
                      className="cursor-pointer rounded-full border border-white/15 bg-gray-900 px-3 py-2 text-xs font-semibold text-white outline-none transition hover:border-violet-400 focus:ring-2 focus:ring-violet-400"
                    >
                      {t("nav.hire")}
                    </button>
                  </li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
