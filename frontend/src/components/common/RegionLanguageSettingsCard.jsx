import React, { useEffect, useMemo, useState } from 'react';
import { Globe, CheckCircle2 } from 'lucide-react';
import Card from './Card';
import Button from './Button';
import CountrySelect from './CountrySelect';
import { useLanguage } from '../../context/LanguageContext';

export default function RegionLanguageSettingsCard() {
  const {
    country,
    language,
    countries,
    languages,
    languageMap,
    applyPreferences,
    t,
  } = useLanguage();

  const [selectedCountry, setSelectedCountry] = useState(country);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setSelectedCountry(country);
  }, [country]);

  useEffect(() => {
    setSelectedLanguage(language);
  }, [language]);

  const selectedCountryObj = useMemo(
    () => countries.find((c) => c.code === selectedCountry) || countries[0],
    [countries, selectedCountry]
  );

  const suggestedLangs = useMemo(() => {
    const list = [];
    const seen = new Set();
    (selectedCountryObj?.languages || ['en']).forEach((code) => {
      if (!seen.has(code) && languageMap[code]) {
        seen.add(code);
        list.push(languageMap[code]);
      }
    });
    return list;
  }, [selectedCountryObj, languageMap]);

  const otherLangs = useMemo(() => {
    const sugSet = new Set(suggestedLangs.map((l) => l.code));
    return languages.filter((l) => !sugSet.has(l.code));
  }, [languages, suggestedLangs]);

  const handleSave = (e) => {
    e.preventDefault();
    applyPreferences(selectedCountry, selectedLanguage);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            {t('settings.regionLanguageTitle')}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('settings.regionLanguageSub')}
          </p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
          <Globe className="w-4 h-4" />
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
          {savedFeedback && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              {t('common.settingsSaved')}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CountrySelect
              id="settings-country-select"
              label={t('settings.preferredCountry')}
              value={selectedCountry}
              onChange={(nextCode) => setSelectedCountry(nextCode)}
            />

            <div>
              <label
                htmlFor="settings-language-select"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                {t('settings.preferredLanguage')}
              </label>
              <select
                id="settings-language-select"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 hover:border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 cursor-pointer"
              >
                <optgroup label={t('globe.suggestedForCountry', { country: selectedCountryObj.name })}>
                  {suggestedLangs.map((langItem) => (
                    <option key={`set-sug-${langItem.code}`} value={langItem.code}>
                      {langItem.nativeName} ({langItem.name})
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t('globe.allLanguages')}>
                  {otherLangs.map((langItem) => (
                    <option key={`set-all-${langItem.code}`} value={langItem.code}>
                      {langItem.nativeName} ({langItem.name})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            {t('settings.languageSavedNote')}
          </p>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              {t('globe.applyButton')}
            </Button>
          </div>
      </form>
    </Card>
  );
}
