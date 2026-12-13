import en from './translations/en.js';
import { ta, hi, te, ml } from './translations/ta_hi_te_ml.js';
import { kn, bn, mr, gu } from './translations/kn_bn_mr_gu.js';
import { pa, ur, or as orLang, as as asLang } from './translations/pa_ur_or_as.js';
import { es, fr, de, pt } from './translations/es_fr_de_pt.js';
import { cy, gd, pl, tr } from './translations/cy_gd_pl_tr.js';
import { ru, it, nl } from './translations/ru_it_nl.js';
import { zh, ja, ko, ar } from './translations/zh_ja_ko_ar.js';
import { ne, si, ms, id } from './translations/ne_si_ms_id.js';
import { th, vi, fa, sw } from './translations/th_vi_fa_sw.js';
import { CLINICAL_DISCLAIMER } from '../utils/constants.js';

export const TRANSLATIONS = {
  en,
  ta,
  hi,
  te,
  ml,
  kn,
  bn,
  mr,
  gu,
  pa,
  ur,
  or: orLang,
  as: asLang,
  es,
  fr,
  de,
  pt,
  cy,
  gd,
  pl,
  tr,
  ru,
  it,
  nl,
  zh,
  ja,
  ko,
  ar,
  ne,
  si,
  ms,
  id,
  th,
  vi,
  fa,
  sw,
};

function getNestedValue(obj, path) {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length; i += 1) {
    if (current && typeof current === 'object' && Object.prototype.hasOwnProperty.call(current, parts[i])) {
      current = current[parts[i]];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

function interpolate(template, vars = {}) {
  if (!template || !vars || typeof vars !== 'object') return template;
  return template.replace(/\{(\w+)\}/g, (match, token) => {
    return Object.prototype.hasOwnProperty.call(vars, token) ? String(vars[token]) : match;
  });
}

export function translate(lang, key, vars = {}) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const raw = getNestedValue(dict, key) ?? getNestedValue(TRANSLATIONS.en, key) ?? key;
  return interpolate(raw, vars);
}

export function translateStatus(status, lang = 'en') {
  if (!status) return '';
  const upper = String(status).toUpperCase().trim();
  const translated = getNestedValue(TRANSLATIONS[lang] || TRANSLATIONS.en, `statuses.${upper}`)
    ?? getNestedValue(TRANSLATIONS.en, `statuses.${upper}`);
  if (translated) return translated;
  return String(status).replace(/_/g, ' ');
}

export function translateBackendText(text, lang = 'en') {
  if (!text) return '';
  if (lang === 'en') return text;

  const trimmed = String(text).trim();
  if (trimmed === CLINICAL_DISCLAIMER) {
    return translate(lang, 'footer.clinicalDisclaimer');
  }

  // Common network/validation phrases returned directly by API/browser fetch
  const lower = trimmed.toLowerCase();
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('unable to reach the backend')) {
    return translate(lang, 'validation.backendUnreachable');
  }
  if (lower === 'passwords do not match.') {
    return translate(lang, 'validation.passwordsNoMatch');
  }

  return text;
}

export function getFlattenKeys(obj, prefix = '') {
  const keys = [];
  if (!obj || typeof obj !== 'object') return keys;
  Object.keys(obj).forEach((k) => {
    const full = prefix ? `${prefix}.${k}` : k;
    if (obj[k] && typeof obj[k] === 'object') {
      keys.push(...getFlattenKeys(obj[k], full));
    } else {
      keys.push(full);
    }
  });
  return keys;
}
