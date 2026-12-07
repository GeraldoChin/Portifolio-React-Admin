import { useState, useEffect } from "react";
import { FaBell, FaCog, FaSignOutAlt, FaMoon, FaSun, FaUser } from "react-icons/fa";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <header className="sticky top-0 z-40 m-3 flex min-h-16 flex-shrink-0 items-center justify-between gap-2 border-b border-[#a78bfa]/30 bg-gray-900/95 px-3 pl-14 shadow-lg shadow-black/20 backdrop-blur sm:m-5 sm:min-h-20 sm:px-5 sm:pl-16 lg:m-7 lg:h-20 lg:px-8">

      {/* Título */}
      <div>
        <h1 className="bg-linear-to-r from-white to-[#a78bfa] bg-clip-text text-lg font-bold text-transparent sm:text-2xl">
          Admin Dashboard
        </h1>
        <p className="text-sm text-gray-400">Gerencie seu portfólio</p>
      </div>

      {/* Ações */}
      <div className="relative flex shrink-0 items-center gap-2 sm:gap-5">

        {/* Dark / Light */}
        <button
          onClick={() => setDark(!dark)}
          className="rounded-lg bg-gray-800/50 p-2 text-gray-300 transition hover:bg-[#a78bfa]/20 hover:text-[#a78bfa] sm:p-3"
        >
          {dark ? <FaSun /> : <FaMoon />}
        </button>

        {/* Notificação */}
        <button className="relative hidden rounded-lg bg-gray-800/50 p-2 text-gray-300 transition hover:bg-[#a78bfa]/20 hover:text-[#a78bfa] sm:block sm:p-3">
          <FaBell />
          <span className="absolute top-2 right-2 w-2 h-2 bg-[#a78bfa] rounded-full"></span>
        </button>

        {/* Perfil */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 rounded-lg bg-gray-800/50 px-2 py-2 transition hover:bg-[#a78bfa]/20 sm:gap-3 sm:px-3"
          >
            <img
              src="https://i.pravatar.cc/150?img=12"
              alt="Perfil"
              className="h-8 w-8 rounded-full border-2 border-[#a78bfa] sm:h-10 sm:w-10"
            />
            <div className="text-left hidden sm:block">
              <p className="text-sm font-semibold text-white">Geraldo</p>
              <p className="text-xs text-gray-400">Administrador</p>
            </div>
          </button>

          {/* Dropdown */}
          {open && (
            <div className="absolute right-0 mt-3 w-48 bg-gray-900 border border-[#a78bfa]/20 rounded-xl shadow-lg overflow-hidden z-50">
              <button className="flex items-center gap-3 w-full px-4 py-3 text-gray-300 hover:bg-[#a78bfa]/20 transition">
                <FaUser /> Perfil
              </button>
              <button className="flex items-center gap-3 w-full px-4 py-3 text-gray-300 hover:bg-[#a78bfa]/20 transition">
                <FaCog /> Configurações
              </button>
              <button className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-500/10 transition">
                <FaSignOutAlt /> Sair
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
