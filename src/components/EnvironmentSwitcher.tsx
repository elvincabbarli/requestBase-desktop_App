import { useState } from "react";
import "./EnvironmentSwitcher.css";
import type { Environment } from "../types";
import { tr, useLanguage } from "../i18n";

type Props = {
  environments: Environment[];
  activeId: string;
  activeName: string;
  onChange: (id: string) => void;
  onAdd: (name: string) => void;
  onRemove: () => void;
};

export function EnvironmentSwitcher({
  environments,
  activeId,
  activeName,
  onChange,
  onAdd,
  onRemove,
}: Props) {
  const { language } = useLanguage();
  const t = (text: string) => tr(language, text);
  const [dialog, setDialog] = useState<"add" | "remove" | null>(null);
  const [name, setName] = useState("");

  function submitNewEnvironment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName("");
    setDialog(null);
  }

  return (
    <>
      <div className="environment-switcher">
        <label>
          {t("MÜHİT")}
          <select
            value={activeId}
            onChange={(event) => onChange(event.target.value)}
          >
            {environments.map((environment) => (
              <option key={environment.id} value={environment.id}>
                {environment.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => setDialog("add")}>
          {t("+ Yeni")}
        </button>
        <button
          type="button"
          className="environment-remove"
          onClick={() => setDialog("remove")}
          disabled={environments.length < 2}
          title={t("Bu mühiti sil")}
        >
          {t("Sil")}
        </button>
      </div>
      {dialog && (
        <div
          className="environment-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialog(null);
          }}
        >
          <section
            className="environment-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="environment-dialog-title"
          >
            {dialog === "add" ? (
              <form onSubmit={submitNewEnvironment}>
                <h2 id="environment-dialog-title">{t("Yeni mühit")}</h2>
                <p>
                  {t(
                    "Mühit üçün ad yaz. Server ünvanını növbəti addımda daxil edə bilərsən.",
                  )}
                </p>
                <label htmlFor="environment-name">{t("Mühitin adı")}</label>
                <input
                  id="environment-name"
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={t("Məsələn, Sınaq")}
                />
                <div className="environment-dialog-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setDialog(null);
                      setName("");
                    }}
                  >
                    {t("Ləğv et")}
                  </button>
                  <button
                    type="submit"
                    className="environment-dialog-primary"
                    disabled={!name.trim()}
                  >
                    {t("Yarat")}
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <h2 id="environment-dialog-title">{t("Mühit silinsin?")}</h2>
                <p>
                  “{activeName}”{" "}
                  {t("mühiti və ona aid saxlanmış sorğular silinəcək.")}
                </p>
                <div className="environment-dialog-actions">
                  <button type="button" onClick={() => setDialog(null)}>
                    {t("Ləğv et")}
                  </button>
                  <button
                    type="button"
                    className="environment-dialog-danger"
                    onClick={() => {
                      onRemove();
                      setDialog(null);
                    }}
                  >
                    {t("Sil")}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
