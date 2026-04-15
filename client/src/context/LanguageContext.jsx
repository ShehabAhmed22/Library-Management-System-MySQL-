import { createContext, useContext, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../languages/index";

const LanguageContext = createContext();

// RTL languages list
const RTL_LANGUAGES = ["ar", "he", "ur", "fa", "ps"];

export const LanguageProvider = ({ children }) => {
  const { t, ready } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(
    () => localStorage.getItem("language") || "en",
  );
  const [, forceUpdate] = useState(0);

  // Helper function to check if language is RTL
  const isRTLLanguage = (lang) => RTL_LANGUAGES.includes(lang);

  // Initialize language on mount
  useEffect(() => {
    if (!ready) return;

    const savedLang = localStorage.getItem("language") || "en";

    // Set HTML attributes for RTL
    document.documentElement.dir = isRTLLanguage(savedLang) ? "rtl" : "ltr";
    document.documentElement.lang = savedLang;

    // Change i18n language if it's different
    if (i18n.language !== savedLang) {
      i18n.changeLanguage(savedLang).catch(console.error);
    }

    setCurrentLanguage(savedLang);
  }, [ready]);

  // Subscribe to language changes
  useEffect(() => {
    const handleLanguageChange = (lng) => {
      setCurrentLanguage(lng);
      forceUpdate((prev) => prev + 1);

      // Update HTML attributes for RTL
      document.documentElement.dir = isRTLLanguage(lng) ? "rtl" : "ltr";
      document.documentElement.lang = lng;
    };

    i18n.on("languageChanged", handleLanguageChange);

    return () => {
      i18n.off("languageChanged", handleLanguageChange);
    };
  }, []);

  const changeLanguage = (lang) => {
    if (!i18n?.changeLanguage) {
      console.error("i18n.changeLanguage is not available");
      return;
    }

    i18n
      .changeLanguage(lang)
      .then(() => {
        localStorage.setItem("language", lang);
        setCurrentLanguage(lang);
        forceUpdate((prev) => prev + 1);

        // Update HTML attributes for RTL support
        document.documentElement.dir = isRTLLanguage(lang) ? "rtl" : "ltr";
        document.documentElement.lang = lang;
      })
      .catch((error) => {
        console.error("Error changing language:", error);
      });
  };

  const value = {
    currentLanguage,
    changeLanguage,
    t,
    isRTL: isRTLLanguage(currentLanguage),
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
