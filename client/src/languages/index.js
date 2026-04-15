import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Define translations
import enTranslations from "./english.json";
import arTranslations from "./arabic.json";

const resources = {
  en: enTranslations,
  ar: arTranslations,
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem("language") || "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
    bindI18n: "languageChanged loaded", // IMPORTANT: Subscribe to language changes
    bindI18nStore: "added removed",
    transEmptyNodeValue: "",
    transSupportBasicHtmlNodes: true,
    transKeepBasicHtmlNodesFor: ["br", "strong", "i"],
  },
  debug: false,
});

export default i18n;
