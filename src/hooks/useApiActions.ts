import {
  initialBodyValue,
  initialParameterValues,
  parseOpenApi,
  type ApiSpec,
} from "../openapi";
import type { Endpoint, Environment } from "../types";
import type { AppState } from "./useAppState";

type Options = {
  showNotice: (message: string) => void;
  cancelCurrentRequest: () => void;
  openWorkspace: () => void;
};

export function useApiActions(
  state: AppState,
  { showNotice, cancelCurrentRequest, openWorkspace }: Options,
) {
  function selectEndpoint(endpoint: Endpoint) {
    cancelCurrentRequest();
    state.setBusy(false);
    state.setActiveEndpoint(endpoint);
    state.setParameters(initialParameterValues(endpoint));
    state.setBody(initialBodyValue(endpoint.bodySchema));
    state.setContentType(endpoint.contentType ?? "");
    state.setShowAuth(Boolean(endpoint.authRequired));
    state.setStatus("Gözləyir");
    state.setResult("Bu endpoint üçün hələ sorğu göndərilməyib.");
    state.setElapsed("—");
  }

  function switchEnvironment(id: string) {
    cancelCurrentRequest();
    state.setActiveEnvironmentId(id);
    const nextEndpoint = (state.endpointCache[id] ?? [])[0] ?? null;
    state.setActiveEndpoint(nextEndpoint);
    state.setParameters(
      nextEndpoint ? initialParameterValues(nextEndpoint) : {},
    );
    state.setBody(
      nextEndpoint ? initialBodyValue(nextEndpoint.bodySchema) : {},
    );
    state.setContentType(nextEndpoint?.contentType ?? "");
    state.setShowAuth(Boolean(nextEndpoint?.authRequired));
    state.setBusy(false);
    state.setStatus("Gözləyir");
    state.setResult("Bu mühitdə endpoint seç və sorğunu göndər.");
    state.setElapsed("—");
  }

  function addEnvironment(name: string) {
    const next: Environment = {
      id: crypto.randomUUID(),
      name,
      baseUrl: state.environment.baseUrl,
      specPath: state.environment.specPath,
    };
    state.setEnvironments((items) => [...items, next]);
    state.setActiveEnvironmentId(next.id);
    openWorkspace();
    state.setActiveEndpoint(null);
    state.setContentType("");
    state.setStatus("Gözləyir");
    state.setResult("Yeni mühit üçün OpenAPI sənədinə qoşul.");
    state.setElapsed("—");
  }

  function removeEnvironment() {
    if (state.environments.length < 2) return;
    const remaining = state.environments.filter(
      (item) => item.id !== state.environment.id,
    );
    state.setEnvironments(remaining);
    state.setActiveEnvironmentId(remaining[0].id);
    const remainingEndpoint =
      (state.endpointCache[remaining[0].id] ?? [])[0] ?? null;
    state.setActiveEndpoint(remainingEndpoint);
    state.setContentType(remainingEndpoint?.contentType ?? "");
    state.setEndpointCache((cache) => {
      const next = { ...cache };
      delete next[state.environment.id];
      return next;
    });
    state.setSavedRequests((items) =>
      items.filter((item) => item.environmentId !== state.environment.id),
    );
    state.setTokens((items) => {
      const next = { ...items };
      delete next[state.environment.id];
      return next;
    });
    state.setStatus("Gözləyir");
    state.setResult("Mühit dəyişdirildi.");
    state.setElapsed("—");
  }

  function updateEnvironment(changes: Partial<Environment>) {
    state.setEnvironments((items) =>
      items.map((item) =>
        item.id === state.environment.id ? { ...item, ...changes } : item,
      ),
    );
  }

  async function connectApi() {
    cancelCurrentRequest();
    state.setEndpointCache((cache) => {
      const next = { ...cache };
      delete next[state.environment.id];
      return next;
    });
    state.setActiveEndpoint(null);
    state.setParameters({});
    state.setBody({});
    state.setContentType("");
    state.setShowAuth(false);
    state.setStatus("Gözləyir");
    state.setResult("OpenAPI sənədinə qoşulub endpoint seç.");
    state.setElapsed("—");

    const root = state.environment.baseUrl.trim().replace(/\/$/, "");
    const specPath = state.environment.specPath.trim();
    if (!root || !specPath) {
      showNotice("Backend ünvanını və OpenAPI yolunu daxil et.");
      return;
    }
    try {
      const parsedBase = new URL(root);
      if (parsedBase.protocol !== "http:" && parsedBase.protocol !== "https:") {
        showNotice("Backend ünvanı http:// və ya https:// ilə başlamalıdır.");
        return;
      }
    } catch {
      showNotice("Backend ünvanı düzgün deyil. Məsələn: http://localhost:3000");
      return;
    }

    state.setBusy(true);
    try {
      const documentPath = specPath.startsWith("/") ? specPath : `/${specPath}`;
      const response = await fetch(root + documentPath, {
        signal: AbortSignal.timeout(10000),
      });
      if (response.status === 404)
        throw new Error(
          "OpenAPI sənədi tapılmadı. Yol çox vaxt /api-json olur.",
        );
      if (!response.ok)
        throw new Error(
          `Server OpenAPI sənədini qaytarmadı (${response.status}).`,
        );

      let spec: ApiSpec;
      try {
        spec = (await response.json()) as ApiSpec;
      } catch {
        throw new Error(
          "Bu ünvandan JSON sənədi gəlmədi. OpenAPI JSON ünvanını yoxla.",
        );
      }
      const found = parseOpenApi(spec);
      if (!found.length)
        throw new Error("OpenAPI sənədi açıldı, amma endpoint tapılmadı.");

      state.setEndpointCache((cache) => ({
        ...cache,
        [state.environment.id]: found,
      }));
      state.setActiveEndpoint(found[0]);
      state.setParameters(initialParameterValues(found[0]));
      state.setBody(initialBodyValue(found[0].bodySchema));
      state.setContentType(found[0].contentType ?? "");
      state.setShowAuth(Boolean(found[0].authRequired));
      state.setStatus("Gözləyir");
      state.setResult("Endpoint seçib sorğunu göndər.");
      state.setElapsed("—");
      showNotice(`${found.length} endpoint yükləndi.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Naməlum qoşulma xətası.";
      if (message.includes("timed out")) {
        showNotice(
          "Backend cavab vermədi. Serverin işlədiyini və ünvanı yoxla.",
        );
      } else if (
        message.includes("Failed to fetch") ||
        message.includes("fetch failed") ||
        message.includes("NetworkError")
      ) {
        showNotice(
          "Backend-ə qoşulmaq mümkün olmadı. Serveri yoxla; mənşə xətasıdırsa, CORS icazələrini yoxla.",
        );
      } else {
        showNotice(message);
      }
    } finally {
      state.setBusy(false);
    }
  }

  function updateToken(value: string) {
    state.setToken(value);
    state.setTokens((current) => ({
      ...current,
      [state.environment.id]: value,
    }));
  }

  return {
    selectEndpoint,
    switchEnvironment,
    addEnvironment,
    removeEnvironment,
    updateEnvironment,
    connectApi,
    updateToken,
  };
}
