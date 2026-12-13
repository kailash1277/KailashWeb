import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  COUNTRIES,
  COUNTRY_BY_CODE,
  DEFAULT_COUNTRY_CODE,
  getCountryByCode,
} from '../data/countries';
import {
  LANGUAGES,
  LANGUAGE_LIST,
  DEFAULT_LANGUAGE,
  getLanguageMeta,
} from '../data/languages';
import {
  translate,
  translateStatus,
  translateBackendText,
} from '../i18n';

const COUNTRY_STORAGE_KEY = 'oorum_country';
const LANGUAGE_STORAGE_KEY = 'oorum_language';

const LanguageContext = createContext(null);

function readStoredCountry() {
  try {
    const saved = localStorage.getItem(COUNTRY_STORAGE_KEY);
    if (saved && COUNTRY_BY_CODE[saved.toUpperCase()]) {
      return saved.toUpperCase();
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_COUNTRY_CODE;
}

function readStoredLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && LANGUAGES[saved]) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_LANGUAGE;
}

export function LanguageProvider({ children }) {
  const [country, setCountryState] = useState(readStoredCountry);
  const [language, setLanguageState] = useState(readStoredLanguage);

  const countryObj = useMemo(() => getCountryByCode(country), [country]);
  const languageObj = useMemo(() => getLanguageMeta(language), [language]);
  const dir = languageObj.dir || 'ltr';
  const isRTL = dir === 'rtl';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  // Changing country NEVER overwrites the user's preferred language
  const setCountry = useCallback((nextCode) => {
    const normalized = (nextCode || '').toUpperCase();
    if (!COUNTRY_BY_CODE[normalized]) return;
    setCountryState(normalized);
    try {
      localStorage.setItem(COUNTRY_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const setLanguage = useCallback((nextLang) => {
    if (!LANGUAGES[nextLang]) return;
    setLanguageState(nextLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const applyPreferences = useCallback((nextCountry, nextLang) => {
    if (nextCountry) {
      const normalized = nextCountry.toUpperCase();
      if (COUNTRY_BY_CODE[normalized]) {
        setCountryState(normalized);
        try {
          localStorage.setItem(COUNTRY_STORAGE_KEY, normalized);
        } catch {
          // Ignore storage errors
        }
      }
    }
    if (nextLang && LANGUAGES[nextLang]) {
      setLanguageState(nextLang);
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const t = useCallback(
    (key, vars) => translate(language, key, vars),
    [language]
  );

  const tStatus = useCallback(
    (status) => translateStatus(status, language),
    [language]
  );

  const tMessage = useCallback(
    (text) => translateBackendText(text, language),
    [language]
  );

  const value = useMemo(
    () => ({
      country,
      countryObj,
      countries: COUNTRIES,
      language,
      languageObj,
      languages: LANGUAGE_LIST,
      languageMap: LANGUAGES,
      dir,
      isRTL,
      setCountry,
      setLanguage,
      applyPreferences,
      t,
      tStatus,
      tMessage,
    }),
    [
      country,
      countryObj,
      language,
      languageObj,
      dir,
      isRTL,
      setCountry,
      setLanguage,
      applyPreferences,
      t,
      tStatus,
      tMessage,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
