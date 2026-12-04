import "./SavedRequests.css";
import type { FormEvent } from "react";
import type { SavedRequest } from "../types";
import { tr, useLanguage } from "../i18n";

type Props = {
  items: SavedRequest[];
  onSave: (name: string) => void;
  onLoad: (item: SavedRequest) => void;
  onRemove: (id: string) => void;
};

export function SavedRequests({ items, onSave, onLoad, onRemove }: Props) {
  const { language } = useLanguage();
  const t = (text: string) => tr(language, text);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("requestName") ?? "").trim();
    if (!name) return;
    onSave(name);
    event.currentTarget.reset();
  };
  return (
    <section className="saved-requests">
      <div className="saved-heading">
        <div>
          <p className="eyebrow">{t("YADDA SAXLANILANLAR")}</p>
          <h2>{t("Sorğularım")}</h2>
        </div>
        <span>{items.length}</span>
      </div>
      <form className="save-request-form" onSubmit={save}>
        <input
          name="requestName"
          placeholder={t("Sorğuya ad ver")}
          aria-label={t("Sorğunun adı")}
        />
        <button type="submit">{t("Cari sorğunu saxla")}</button>
      </form>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <button className="saved-load" onClick={() => onLoad(item)}>
                <strong>{item.name}</strong>
                <span>
                  {item.endpoint.method} {item.endpoint.path}
                </span>
              </button>
              <button
                className="saved-remove"
                onClick={() => onRemove(item.id)}
                aria-label={
                  item.name +
                  (language === "en" ? " request delete" : " sorğusunu sil")
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="saved-empty">
          {t("Sorğunu yadda saxlamaq üçün ad yazıb düyməyə bas.")}
        </p>
      )}
    </section>
  );
}
