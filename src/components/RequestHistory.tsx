import { useMemo, useState } from "react";
import "./RequestHistory.css";
import type { RequestRecord } from "../types";
import { tr, useLanguage } from "../i18n";

type Props = {
  items: RequestRecord[];
  onRepeat: (item: RequestRecord) => void;
  onDelete: (ids: string[]) => void;
};

export function RequestHistory({ items, onRepeat, onDelete }: Props) {
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "success" | "failure"
  >("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const t = (text: string) => tr(language, text);
  const visible = useMemo(
    () =>
      items.filter((item) => {
        const text =
          `${item.endpoint.method} ${item.endpoint.path} ${item.status} ${item.result} ${item.environmentName}`.toLowerCase();
        return (
          text.includes(query.toLowerCase()) &&
          (statusFilter === "all" ||
            (statusFilter === "success"
              ? item.status.startsWith("2")
              : !item.status.startsWith("2")))
        );
      }),
    [items, query, statusFilter],
  );

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="request-history">
      <div className="history-heading">
        <div>
          <p className="eyebrow">{t("SON SORĞULAR")}</p>
          <h2>{t("Tarixçə")}</h2>
        </div>
        <span>{items.length}</span>
      </div>
      <div className="history-tools">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("Tarixçədə axtar...")}
          aria-label={t("Tarixçədə axtar...")}
        />
        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as typeof statusFilter)
          }
          aria-label={t("Nəticəyə görə süzgəc")}
        >
          <option value="all">{t("Bütün nəticələr")}</option>
          <option value="success">{t("Uğurlu")}</option>
          <option value="failure">{t("Xətalı")}</option>
        </select>
        {selected.size > 0 && (
          <button
            className="history-delete-selected"
            onClick={() => {
              onDelete([...selected]);
              setSelected(new Set());
            }}
          >
            {t("Seçilənləri sil")} · {selected.size}
          </button>
        )}
      </div>
      {visible.length ? (
        <ul>
          {visible.map((item) => (
            <li key={item.id}>
              <input
                className="history-select"
                type="checkbox"
                checked={selected.has(item.id)}
                onChange={() => toggle(item.id)}
                aria-label={t("Bu sorğunu seç")}
              />
              <div className="history-main">
                <div>
                  <span
                    className={
                      "history-method " + item.endpoint.method.toLowerCase()
                    }
                  >
                    {item.endpoint.method}
                  </span>
                  <code>{item.endpoint.path}</code>
                </div>
                <small>
                  {item.environmentName} ·{" "}
                  {new Date(item.createdAt).toLocaleString(
                    language === "en" ? "en-US" : "az-AZ",
                  )}
                </small>
              </div>
              <span
                className={
                  "history-status " +
                  (item.status.startsWith("2") ? "good" : "")
                }
              >
                {item.status}
              </span>
              <button onClick={() => onRepeat(item)}>
                {t("Təkrar göndər")}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="history-empty">
          {items.length
            ? t("Axtarışa uyğun sorğu yoxdur.")
            : t("Göndərilən sorğular burada görünəcək.")}
        </p>
      )}
    </section>
  );
}
