"use client";

import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";

const languages = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हि" },
  { code: "mr", label: "म" },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
      <Globe className="ml-1 h-4 w-4 text-slate-400" />
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => i18n.changeLanguage(lang.code)}
          className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
            i18n.language === lang.code
              ? "bg-orange-600 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
