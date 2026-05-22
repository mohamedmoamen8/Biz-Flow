import { createContext, useContext, useEffect, useMemo, useState } from "react";
import i18next from "i18next";
import { initReactI18next, useTranslation as useI18nTranslation } from "react-i18next";
import en from "@/i18n/en/common.json";
import ar from "@/i18n/ar/common.json";

type Lang = "en" | "ar";
const LANG_KEY = "bizflow_lang";

const resources = {
  en: { translation: en },
  ar: { translation: ar },
};

if (!i18next.isInitialized) {
  i18next.use(initReactI18next).init({
    resources,
    lng: (localStorage.getItem(LANG_KEY) as Lang) || "en",
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; toggleLang: () => void };
const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>((localStorage.getItem(LANG_KEY) as Lang) || "en");

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    i18next.changeLanguage(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang: (l: Lang) => setLangState(l),
      toggleLang: () => setLangState((p) => (p === "en" ? "ar" : "en")),
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}

export function useT() {
  return useI18nTranslation();
}
