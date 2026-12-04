import "./EndpointSidebar.css";
import type { Endpoint } from "../types";
import { tr, useLanguage } from "../i18n";

type Props = {
  endpoints: Endpoint[];
  groups: string[];
  filter: string;
  activeEndpoint: Endpoint | null;
  onFilterChange: (value: string) => void;
  onSelect: (endpoint: Endpoint) => void;
};

export function EndpointSidebar({
  endpoints,
  groups,
  filter,
  activeEndpoint,
  onFilterChange,
  onSelect,
}: Props) {
  const { language } = useLanguage();
  return (
    <aside className="endpoint-sidebar">
      <div className="sidebar-title">
        <span>{tr(language, "ENDPOINT-LƏR")}</span>
        <span className="endpoint-count">{endpoints.length}</span>
      </div>
      <label className="endpoint-search">
        <span aria-hidden="true">⌕</span>
        <input
          value={filter}
          onChange={(event) => onFilterChange(event.target.value)}
          placeholder={tr(language, "Axtar...")}
        />
      </label>
      <nav className="endpoint-groups" aria-label="Endpoint siyahısı">
        {groups.map((group) => (
          <section className="endpoint-group" key={group}>
            <h2>{group}</h2>
            {endpoints
              .filter((endpoint) => endpoint.tag === group)
              .map((endpoint, index) => (
                <button
                  className={`endpoint-link ${endpoint === activeEndpoint ? "selected" : ""}`}
                  key={`${endpoint.method}-${endpoint.path}-${index}`}
                  onClick={() => onSelect(endpoint)}
                >
                  <span
                    className={`endpoint-method ${endpoint.method.toLowerCase()}`}
                  >
                    {endpoint.method}
                  </span>
                  <span className="endpoint-path">{endpoint.path}</span>
                </button>
              ))}
          </section>
        ))}
        {!endpoints.length && (
          <p className="no-endpoints">
            {tr(
              language,
              filter
                ? "Axtarışa uyğun endpoint yoxdur."
                : "Qoşulduqdan sonra endpoint-lər burada görünəcək.",
            )}
          </p>
        )}
      </nav>
    </aside>
  );
}
