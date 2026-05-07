import { useTranslation } from 'react-i18next';
import { IconGlobe } from './Icons.jsx';

const LANGS = [
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
];

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const current = (i18n.language || 'en').split('-')[0];

  return (
    <div className="lang-switcher" role="group" aria-label={t('header.language')}>
      <IconGlobe size={14} />
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          className={`lang-btn ${current === l.code ? 'active' : ''}`}
          aria-pressed={current === l.code}
          onClick={() => i18n.changeLanguage(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
