import "./AppHeader.css";
import { tr, useLanguage } from "../i18n";
import { THEMES, type ThemeId } from "../theme";

type Props = {
  connected: boolean;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onHome: () => void;
};

export function AppHeader({ connected, theme, onThemeChange, onHome }: Props) {
  const { language, setLanguage } = useLanguage();
  return (
    <header className="app-header">
      <button
        className="app-brand"
        onClick={onHome}
        aria-label={tr(language, "Başlanğıc səhifəsi")}
        title={tr(language, "Başlanğıc səhifəsi")}
      >
        <span className="brand-mark">
          <i />
          <i />
          <i />
        </span>
        <span>
          <strong>RequestBase</strong>
          <small>{tr(language, "API sorğu aləti")}</small>
        </span>
      </button>
      <div className="header-controls">
        <div className="header-status">
          <i className={connected ? "online" : ""} />
          {tr(language, connected ? "Backend qoşulub" : "Lokal iş sahəsi")}
        </div>
        <label
          className="header-select-label theme-select-label"
          title={tr(language, "Tema")}
        >
          <span className="sr-only">{tr(language, "Tema")}</span>
          <select
            aria-label={tr(language, "Tema")}
            value={theme}
            onChange={(event) => onThemeChange(event.target.value as ThemeId)}
          >
            {THEMES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="header-select-label" title={tr(language, "Dil")}>
          <span className="sr-only">{tr(language, "Dil")}</span>
          <select
            aria-label={tr(language, "Dil")}
            value={language}
            onChange={(event) => setLanguage(event.target.value as "az" | "en")}
          >
            <option value="az">AZ</option>
            <option value="en">EN</option>
          </select>
        </label>
      </div>
    </header>
  );
}
