import "./ApiConnection.css";
import { tr, useLanguage } from "../i18n";

type Props = {
  baseUrl: string;
  specPath: string;
  busy: boolean;
  connected: boolean;
  onBaseUrlChange: (value: string) => void;
  onSpecPathChange: (value: string) => void;
  onConnect: () => void;
};

export function ApiConnection({
  baseUrl,
  specPath,
  busy,
  connected,
  onBaseUrlChange,
  onSpecPathChange,
  onConnect,
}: Props) {
  const { language } = useLanguage();
  return (
    <section className="api-connection">
      <div className="connection-heading">
        <div>
          <h2>{tr(language, "Backend bağlantısı")}</h2>
          <p>{tr(language, "OpenAPI sənədinin ünvanını daxil et.")}</p>
        </div>
        <span className="local-label">{tr(language, "YERLİ")}</span>
      </div>
      <div className="connection-fields">
        <label>
          {tr(language, "Backend ünvanı")}
          <input
            value={baseUrl}
            onChange={(event) => onBaseUrlChange(event.target.value)}
            placeholder="http://localhost:3000"
          />
        </label>
        <label>
          {tr(language, "OpenAPI yolu")}
          <input
            value={specPath}
            onChange={(event) => onSpecPathChange(event.target.value)}
            placeholder="/api-json"
          />
        </label>
        <button onClick={onConnect} disabled={busy}>
          {tr(
            language,
            busy ? "Yoxlanır…" : connected ? "Yenilə" : "Qoşul və yüklə",
          )}
        </button>
      </div>
      <div className="connection-help">
        <span>{tr(language, "Nümunə ünvanlar:")}</span>
        <div className="connection-examples">
          <span>
            <b>NestJS</b>
            <code>/api-json</code>
          </span>
          <span>
            <b>Spring Boot</b>
            <code>/v3/api-docs</code>
          </span>
          <span>
            <b>ASP.NET Core</b>
            <code>/swagger/v1/swagger.json</code>
          </span>
          <span>
            <b>FastAPI</b>
            <code>/openapi.json</code>
          </span>
          <span>
            <b>Express</b>
            <code>/api-docs.json</code>
          </span>
        </div>
        <small>
          {tr(
            language,
            "Yol layihənin OpenAPI konfiqurasiyasından asılı olaraq fərqlənə bilər.",
          )}
        </small>
      </div>
    </section>
  );
}
