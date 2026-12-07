import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  const [profileName, setProfileName] = useState("Geraldo Chin");
  const [profileEmail, setProfileEmail] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/settings`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("API unavailable")))
      .then((settings) => {
        if (settings.name) setProfileName(settings.name);
        if (settings.email) setProfileEmail(settings.email);
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="text-center py-10 border-t border-purple-500/20 ">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 sm:px-6">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">
            {profileName.charAt(0).toUpperCase() || "G"}
          </div>
          <span className="text-white font-semibold">{profileName}</span>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-wrap justify-center gap-6 mb-4">
          {[
            ["Home", "nav.home"], ["About", "nav.about"], ["Service", "nav.services"],
            ["Resume", "nav.resume"], ["Skills", "skills.title"], ["Contact", "nav.contact"],
          ].map(([link, key]) => (
            <a
              key={key}
              href={`#${link.toLowerCase()}`}
              className="text-[#a78bfa] hover:text-white transition"
            >
              {t(key)}
            </a>
          ))}
        </div>

        {profileEmail && <a href={`mailto:${profileEmail}`} className="text-sm text-gray-400 hover:text-white">{profileEmail}</a>}

        {/* Copyright */}
        <p className="break-words text-[#a78bfa] text-sm">© {new Date().getFullYear()} Geraldo Chin. {t("footer.rights")}</p>
      </div>
    </footer>
  );
}
