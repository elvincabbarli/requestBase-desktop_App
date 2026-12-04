import type { RequestDraft, RequestRecord, SavedRequest } from "../types";
import type { AppState } from "./useAppState";

type Options = {
  switchEnvironment: (id: string) => void;
  sendRequest: (draft?: RequestDraft) => Promise<void>;
  setView: (view: "home" | "workspace") => void;
  showNotice: (message: string) => void;
};

export function useWorkspaceActions(
  state: AppState,
  { switchEnvironment, sendRequest, setView, showNotice }: Options,
) {
  function saveCurrentRequest(name: string) {
    if (!state.activeEndpoint) {
      showNotice("Əvvəlcə endpoint seç.");
      return;
    }
    const item: SavedRequest = {
      id: crypto.randomUUID(),
      name,
      environmentId: state.environment.id,
      endpoint: state.activeEndpoint,
      parameters: state.parameters,
      body: state.body,
      contentType: state.contentType,
    };
    state.setSavedRequests((items) => [item, ...items]);
    showNotice("Sorğu yadda saxlanıldı.");
  }

  function loadSavedRequest(item: SavedRequest) {
    setView("workspace");
    switchEnvironment(item.environmentId);
    state.setActiveEndpoint(item.endpoint);
    state.setParameters(item.parameters);
    state.setBody(item.body);
    state.setContentType(item.contentType ?? item.endpoint.contentType ?? "");
    state.setShowAuth(Boolean(item.endpoint.authRequired));
    state.setStatus("Gözləyir");
    state.setResult(
      "Yadda saxlanmış sorğu hazırdır. Göndərmək üçün düyməyə bas.",
    );
    state.setElapsed("—");
  }

  function openEnvironment(id: string) {
    switchEnvironment(id);
    setView("workspace");
  }

  function getHistoryEnvironment(item: RequestRecord) {
    return (
      state.environments.find((entry) => entry.id === item.environmentId) ?? {
        id: item.environmentId,
        name: item.environmentName,
        baseUrl: item.baseUrl,
        specPath: "/api-json",
      }
    );
  }

  function openHistoryRequest(item: RequestRecord) {
    const sourceEnvironment = getHistoryEnvironment(item);
    if (
      !state.environments.some((entry) => entry.id === sourceEnvironment.id)
    ) {
      state.setEnvironments((items) => [...items, sourceEnvironment]);
    }
    state.setActiveEnvironmentId(sourceEnvironment.id);
    state.setActiveEndpoint(item.endpoint);
    state.setParameters(item.parameters);
    state.setBody(item.body);
    state.setContentType(item.contentType ?? item.endpoint.contentType ?? "");
    state.setShowAuth(Boolean(item.endpoint.authRequired));
    state.setStatus("Gözləyir");
    state.setResult("Tarixçədəki sorğu hazırdır. Göndərmək üçün düyməyə bas.");
    state.setElapsed("—");
    setView("workspace");
  }

  function repeatHistoryRecord(item: RequestRecord) {
    const sourceEnvironment = getHistoryEnvironment(item);
    if (
      !state.environments.some((entry) => entry.id === sourceEnvironment.id)
    ) {
      state.setEnvironments((items) => [...items, sourceEnvironment]);
    }
    const draft: RequestDraft = {
      environment: sourceEnvironment,
      endpoint: item.endpoint,
      parameters: item.parameters,
      body: item.body,
      contentType: item.contentType ?? item.endpoint.contentType,
    };
    switchEnvironment(item.environmentId);
    state.setActiveEndpoint(item.endpoint);
    state.setParameters(item.parameters);
    state.setBody(item.body);
    state.setContentType(item.contentType ?? item.endpoint.contentType ?? "");
    state.setShowAuth(Boolean(item.endpoint.authRequired));
    void sendRequest(draft);
  }

  return {
    saveCurrentRequest,
    loadSavedRequest,
    openEnvironment,
    openHistoryRequest,
    repeatHistoryRecord,
  };
}
