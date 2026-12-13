import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Globe, Search, Check, X, Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { DEFAULT_COUNTRY_CODE } from '../../data/countries';

export default function CountryLanguageSelector() {
  const {
    country,
    countryObj,
    countries,
    language,
    languageObj,
    languages,
    languageMap,
    applyPreferences,
    t,
  } = useLanguage();

  const [open, setOpen] = useState(false);
  const [draftCountry, setDraftCountry] = useState(country);
  const [draftLanguage, setDraftLanguage] = useState(language);
  const [countrySearch, setCountrySearch] = useState('');
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (open) {
      setDraftCountry(country);
      setDraftLanguage(language);
      setCountrySearch('');
      setTimeout(() => searchRef.current?.focus(), 30);
    }
  }, [open, country, language]);

  useEffect(() => {
    function handleOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const draftCountryObj = useMemo(
    () => countries.find((c) => c.code === draftCountry) || countryObj,
    [countries, draftCountry, countryObj]
  );

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q)
    );
  }, [countries, countrySearch]);

  const suggestedLangObjs = useMemo(() => {
    const codes = draftCountryObj?.languages || ['en'];
    const seen = new Set();
    const list = [];
    codes.forEach((code) => {
      if (!seen.has(code) && languageMap[code]) {
        seen.add(code);
        list.push(languageMap[code]);
      }
    });
    return list;
  }, [draftCountryObj, languageMap]);

  const otherLangObjs = useMemo(() => {
    const suggestedSet = new Set(suggestedLangObjs.map((l) => l.code));
    return languages.filter((l) => !suggestedSet.has(l.code));
  }, [languages, suggestedLangObjs]);

  const topSuggestedLang = suggestedLangObjs[0];

  const handleApply = () => {
    applyPreferences(draftCountry, draftLanguage);
    setOpen(false);
  };

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('nav.globalSettings')}
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="globe-selector-button"
        title={t('nav.globalSettings')}
        className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:bg-slate-50 dark:hover:bg-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
      >
        <Globe className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
        <span className="text-base leading-none shrink-0" aria-hidden="true">
          {countryObj.flag}
        </span>
        <span className="hidden sm:inline text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase">
          {languageObj.code}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t('globe.title')}
          data-testid="globe-selector-panel"
          className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:end-0 top-16 sm:top-auto sm:mt-2 sm:w-[400px] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl z-50 overflow-hidden"
        >
          <div className="px-4 py-3.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('globe.title')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('globe.subtitle')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('common.close')}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Selected country summary pill */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-rose-50/70 border border-rose-200/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                  {draftCountryObj.flag}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                    {t('globe.selectedCountry')}
                  </div>
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {draftCountryObj.name}
                  </div>
                </div>
              </div>
              <div className="text-end shrink-0">
                <div className="text-[11px] font-medium text-slate-500">
                  {t('globe.dialingCode')}
                </div>
                <div className="text-sm font-mono font-bold text-slate-900">
                  {draftCountryObj.dialCode}
                </div>
              </div>
            </div>

            {/* Country search input & list */}
            <div>
              <label
                htmlFor="globe-country-search"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                {t('globe.countrySearchLabel')}
              </label>
              <div className="relative mb-2">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  id="globe-country-search"
                  ref={searchRef}
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder={t('globe.countrySearchPlaceholder')}
                  className="w-full rounded-xl border border-slate-200 bg-white ps-9 pe-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div
                role="listbox"
                aria-label={t('globe.countrySearchLabel')}
                className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white"
              >
                {filteredCountries.length === 0 ? (
                  <div className="px-3 py-5 text-center text-xs text-slate-500">
                    {t('globe.noCountriesFound')}
                  </div>
                ) : (
                  filteredCountries.map((c) => {
                    const isSelected = c.code === draftCountry;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-country-code={c.code}
                        onClick={() => setDraftCountry(c.code)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-start transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-rose-50 text-rose-800 font-semibold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="text-base leading-none shrink-0" aria-hidden="true">
                            {c.flag}
                          </span>
                          <span className="truncate">{c.name}</span>
                          {c.code === DEFAULT_COUNTRY_CODE && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                              {t('globe.suggestedDefault')}
                            </span>
                          )}
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-mono text-slate-500">{c.dialCode}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-rose-600" />}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Suggested & full Language selector */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="globe-language-select"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider"
                >
                  <Languages className="w-3.5 h-3.5 text-rose-600" />
                  {t('globe.languageLabel')}
                </label>
                {topSuggestedLang && topSuggestedLang.code !== draftLanguage && (
                  <button
                    type="button"
                    onClick={() => setDraftLanguage(topSuggestedLang.code)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    {t('globe.useSuggested', { language: topSuggestedLang.nativeName })}
                  </button>
                )}
              </div>

              <select
                id="globe-language-select"
                data-testid="globe-language-select"
                value={draftLanguage}
                onChange={(e) => setDraftLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 hover:border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 cursor-pointer"
              >
                <optgroup label={t('globe.suggestedForCountry', { country: draftCountryObj.name })}>
                  {suggestedLangObjs.map((langItem) => (
                    <option key={`sug-${langItem.code}`} value={langItem.code}>
                      {langItem.nativeName} ({langItem.name})
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t('globe.allLanguages')}>
                  {otherLangObjs.map((langItem) => (
                    <option key={`all-${langItem.code}`} value={langItem.code}>
                      {langItem.nativeName} ({langItem.name})
                    </option>
                  ))}
                </optgroup>
              </select>

              <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed">
                {t('globe.languageNote')}
              </p>
            </div>
          </div>

          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              {t('globe.cancelButton')}
            </button>
            <button
              type="button"
              data-testid="globe-apply-button"
              onClick={handleApply}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-colors cursor-pointer"
            >
              {t('globe.applyButton')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
