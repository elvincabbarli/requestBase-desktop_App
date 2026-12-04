import "./HomePage.css";
import type {
  Endpoint,
  Environment,
  RequestRecord,
  SavedRequest,
} from "../types";
import { tr, useLanguage } from "../i18n";

type Props = {
  environments: Environment[];
  endpointCache: Record<string, Endpoint[]>;
  savedRequests: SavedRequest[];
  history: RequestRecord[];
  activeEnvironmentId: string;
  onOpenEnvironment: (id: string) => void;
  onOpenSavedRequest: (item: SavedRequest) => void;
  onOpenHistoryRequest: (item: RequestRecord) => void;
};

export function HomePage({
  environments,
  endpointCache,
  savedRequests,
  history,
  activeEnvironmentId,
  onOpenEnvironment,
  onOpenSavedRequest,
  onOpenHistoryRequest,
}: Props) {
  const { language } = useLanguage();
  const t = (text: string) => tr(language, text);
  const activeEnvironment =
    environments.find((item) => item.id === activeEnvironmentId) ??
    environments[0];
  const recent = history.slice(0, 6);
  const saved = savedRequests.slice(0, 6);

  return (
    <main className="home-page">
      <section className="home-welcome">
        <div className="home-welcome-copy">
          <p className="eyebrow">{t("REQUESTBASE · API İŞ SAHƏSİ")}</p>
          <h1>{t("Xoş gəlmisən")}</h1>
          <p>
            {t(
              "Backend-ə qoşul, endpoint-ləri yoxla, sorğuları saxla və cavabları müqayisə et.",
            )}
          </p>
          {activeEnvironment && (
            <button
              className="home-primary"
              onClick={() => onOpenEnvironment(activeEnvironment.id)}
            >
              {t("İş sahəsini aç")} <span>→</span>
            </button>
          )}
        </div>
        <div className="home-welcome-mark" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </section>

      <div className="home-grid">
        <section className="home-card home-environments">
          <div className="home-card-heading">
            <div>
              <p className="eyebrow">{t("QOŞULMALAR")}</p>
              <h2>{t("Mühitlər")}</h2>
            </div>
            <span>{environments.length}</span>
          </div>
          {environments.length ? (
            <ul>
              {environments.map((environment) => (
                <li key={environment.id}>
                  <div className="home-item-icon">↗</div>
                  <div className="home-item-copy">
                    <strong>{environment.name}</strong>
                    <small>
                      {environment.baseUrl} ·{" "}
                      {(endpointCache[environment.id] ?? []).length}{" "}
                      {t("endpoint")}
                    </small>
                  </div>
                  <button onClick={() => onOpenEnvironment(environment.id)}>
                    {t("Aç")}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="home-empty">
              {t("Mühit əlavə etdikdən sonra burada görünəcək.")}
            </p>
          )}
        </section>

        <section className="home-card">
          <div className="home-card-heading">
            <div>
              <p className="eyebrow">{t("YADDA SAXLANILANLAR")}</p>
              <h2>{t("Sorğularım")}</h2>
            </div>
            <span>{savedRequests.length}</span>
          </div>
          {saved.length ? (
            <ul>
              {saved.map((item) => (
                <li key={item.id}>
                  <div className="home-item-icon">⌘</div>
                  <button
                    className="home-item-copy home-item-open"
                    onClick={() => onOpenSavedRequest(item)}
                  >
                    <strong>{item.name}</strong>
                    <small>
                      {item.endpoint.method} {item.endpoint.path}
                    </small>
                  </button>
                  <button onClick={() => onOpenSavedRequest(item)}>
                    {t("Aç")}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="home-empty">
              {t("Saxladığın sorğular burada görünəcək.")}
            </p>
          )}
        </section>

        <section className="home-card home-recent-card">
          <div className="home-card-heading">
            <div>
              <p className="eyebrow">{t("SON FƏALİYYƏT")}</p>
              <h2>{t("Son sorğular")}</h2>
            </div>
            <span>{history.length}</span>
          </div>
          {recent.length ? (
            <ul>
              {recent.map((item) => (
                <li key={item.id}>
                  <span
                    className={
                      "home-method " + item.endpoint.method.toLowerCase()
                    }
                  >
                    {item.endpoint.method}
                  </span>
                  <button
                    className="home-item-copy home-item-open"
                    onClick={() => onOpenHistoryRequest(item)}
                  >
                    <strong>{item.endpoint.path}</strong>
                    <small>
                      {item.environmentName} · {item.status}
                    </small>
                  </button>
                  <button onClick={() => onOpenHistoryRequest(item)}>
                    {t("Aç")}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="home-empty">
              {t("Sorğu göndərəndən sonra son fəaliyyət burada görünəcək.")}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
