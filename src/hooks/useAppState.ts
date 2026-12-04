import { useEffect, useMemo, useState } from "react";
import type {
  Endpoint,
  Environment,
  RequestRecord,
  SavedRequest,
} from "../types";
import { isThemeId, type ThemeId } from "../theme";

export const DEFAULT_ENVIRONMENT: Environment = {
  id: "local",
  name: "Lokal",
  baseUrl: "http://localhost:3000",
  specPath: "/api-json",
};

const STORAGE = {
  environments: "routecraft.environments.v1",
  activeEnvironment: "routecraft.active-environment.v1",
  endpointCache: "routecraft.endpoint-cache.v1",
  savedRequests: "routecraft.saved-requests.v1",
  history: "routecraft.history.v1",
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useAppState(showNotice: (message: string) => void) {
  const [theme, setTheme] = useState<ThemeId>(() => {
    const stored = localStorage.getItem("routecraft.theme");
    return isThemeId(stored) ? stored : "github-dark";
  });
  const [environments, setEnvironments] = useState<Environment[]>(() =>
    readStored(STORAGE.environments, [DEFAULT_ENVIRONMENT]),
  );
  const [activeEnvironmentId, setActiveEnvironmentId] = useState(() =>
    readStored(STORAGE.activeEnvironment, DEFAULT_ENVIRONMENT.id),
  );
  const [endpointCache, setEndpointCache] = useState<
    Record<string, Endpoint[]>
  >(() => readStored(STORAGE.endpointCache, {}));
  const [savedRequests, setSavedRequests] = useState<SavedRequest[]>(() =>
    readStored(STORAGE.savedRequests, []),
  );
  const [history, setHistory] = useState<RequestRecord[]>(() =>
    readStored(STORAGE.history, []),
  );
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [secretsLoaded, setSecretsLoaded] = useState(false);
  const [activeEndpoint, setActiveEndpoint] = useState<Endpoint | null>(null);
  const [filter, setFilter] = useState("");
  const [parameters, setParameters] = useState<Record<string, string>>({});
  const [body, setBody] = useState<unknown>({});
  const [contentType, setContentType] = useState("");
  const [token, setToken] = useState("");
  const [showAuth, setShowAuth] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Gözləyir");
  const [result, setResult] = useState(
    "Backend-ə qoşulub endpoint seçdikdən sonra cavab burada görünəcək.",
  );
  const [elapsed, setElapsed] = useState("—");

  const environment =
    environments.find((item) => item.id === activeEnvironmentId) ??
    environments[0] ??
    DEFAULT_ENVIRONMENT;
  const endpoints = endpointCache[environment.id] ?? [];
  const connected = endpoints.length > 0;
  const filteredEndpoints = useMemo(
    () =>
      endpoints.filter((endpoint) =>
        `${endpoint.method} ${endpoint.path} ${endpoint.tag} ${endpoint.summary}`
          .toLowerCase()
          .includes(filter.toLowerCase()),
      ),
    [endpoints, filter],
  );
  const groups = useMemo(
    () => [...new Set(filteredEndpoints.map((endpoint) => endpoint.tag))],
    [filteredEndpoints],
  );
  const previousResponses = activeEndpoint
    ? history.filter(
        (item) =>
          item.environmentId === environment.id &&
          item.endpoint.id === activeEndpoint.id,
      )
    : [];
  const previousResponse =
    previousResponses.length > 1
      ? {
          status: previousResponses[1].status,
          result: previousResponses[1].result,
        }
      : undefined;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("routecraft.theme", theme);
  }, [theme]);
  useEffect(() => {
    localStorage.setItem(STORAGE.environments, JSON.stringify(environments));
  }, [environments]);
  useEffect(() => {
    localStorage.setItem(
      STORAGE.activeEnvironment,
      JSON.stringify(activeEnvironmentId),
    );
  }, [activeEnvironmentId]);
  useEffect(() => {
    localStorage.setItem(STORAGE.endpointCache, JSON.stringify(endpointCache));
  }, [endpointCache]);
  useEffect(() => {
    localStorage.setItem(STORAGE.savedRequests, JSON.stringify(savedRequests));
  }, [savedRequests]);
  useEffect(() => {
    localStorage.setItem(
      STORAGE.history,
      JSON.stringify(history.slice(0, 100)),
    );
  }, [history]);
  useEffect(() => {
    window.routecraft
      ?.loadSecrets()
      .then((stored) => {
        setTokens(stored);
        setSecretsLoaded(true);
      })
      .catch(() => setSecretsLoaded(true));
  }, []);
  useEffect(() => {
    setToken(tokens[environment.id] ?? "");
  }, [environment.id, tokens]);
  useEffect(() => {
    if (!secretsLoaded || !window.routecraft) return;
    const timeout = window.setTimeout(() => {
      window.routecraft
        ?.saveSecrets(tokens)
        .catch(() =>
          showNotice("Giriş məlumatını şifrəli saxlamaq mümkün olmadı."),
        );
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [tokens, secretsLoaded, showNotice]);

  return {
    theme,
    setTheme,
    environments,
    setEnvironments,
    activeEnvironmentId,
    setActiveEnvironmentId,
    endpointCache,
    setEndpointCache,
    savedRequests,
    setSavedRequests,
    history,
    setHistory,
    tokens,
    setTokens,
    activeEndpoint,
    setActiveEndpoint,
    filter,
    setFilter,
    parameters,
    setParameters,
    body,
    setBody,
    contentType,
    setContentType,
    token,
    setToken,
    showAuth,
    setShowAuth,
    busy,
    setBusy,
    status,
    setStatus,
    result,
    setResult,
    elapsed,
    setElapsed,
    environment,
    endpoints,
    connected,
    filteredEndpoints,
    groups,
    previousResponse,
  };
}

export type AppState = ReturnType<typeof useAppState>;
