import type { Endpoint, Environment, SavedRequest } from "../types";
import type { AppState } from "./useAppState";
import type { Language } from "../i18n";

export function useWorkspaceTransfer(
  state: AppState,
  language: Language,
  showNotice: (message: string) => void,
) {
  function exportWorkspace() {
    const data = {
      format: "routecraft-workspace",
      version: 1,
      exportedAt: new Date().toISOString(),
      environments: state.environments,
      savedRequests: state.savedRequests,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "requestbase-workspace.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotice("Mühit və saxlanmış sorğular fayla çıxarıldı.");
  }

  async function importWorkspace(file: File) {
    try {
      const data = JSON.parse(await file.text()) as {
        format?: string;
        version?: number;
        environments?: unknown[];
        savedRequests?: unknown[];
      };
      if (
        data.format !== "routecraft-workspace" ||
        data.version !== 1 ||
        !Array.isArray(data.environments) ||
        !Array.isArray(data.savedRequests)
      ) {
        throw new Error(
          "Bu RequestBase köçürmə faylı deyil və ya versiyası dəstəklənmir.",
        );
      }

      const environmentMap = new Map<string, string>();
      const importedEnvironments: Environment[] = data.environments.flatMap(
        (value) => {
          if (!value || typeof value !== "object") return [];
          const item = value as Partial<Environment>;
          if (
            typeof item.id !== "string" ||
            typeof item.name !== "string" ||
            typeof item.baseUrl !== "string" ||
            typeof item.specPath !== "string"
          )
            return [];
          const id = crypto.randomUUID();
          environmentMap.set(item.id, id);
          return [
            {
              id,
              name: item.name,
              baseUrl: item.baseUrl,
              specPath: item.specPath,
            },
          ];
        },
      );
      if (!importedEnvironments.length)
        throw new Error("Faylda etibarlı mühit tapılmadı.");

      const importedRequests: SavedRequest[] = data.savedRequests.flatMap(
        (value) => {
          if (!value || typeof value !== "object") return [];
          const item = value as Partial<SavedRequest>;
          const newEnvironmentId =
            typeof item.environmentId === "string"
              ? environmentMap.get(item.environmentId)
              : undefined;
          const endpoint = item.endpoint as Partial<Endpoint> | undefined;
          if (
            !newEnvironmentId ||
            typeof item.name !== "string" ||
            !endpoint ||
            typeof endpoint.id !== "string" ||
            typeof endpoint.method !== "string" ||
            typeof endpoint.path !== "string" ||
            !Array.isArray(endpoint.parameters)
          )
            return [];
          return [
            {
              ...item,
              id: crypto.randomUUID(),
              environmentId: newEnvironmentId,
            } as SavedRequest,
          ];
        },
      );

      state.setEnvironments((items) => [...items, ...importedEnvironments]);
      state.setSavedRequests((items) => [...importedRequests, ...items]);
      state.setActiveEnvironmentId(importedEnvironments[0].id);
      state.setActiveEndpoint(null);
      state.setParameters({});
      state.setBody({});
      state.setContentType("");
      state.setStatus("Gözləyir");
      state.setResult(
        "İdxal edilmiş mühitdə endpoint-ləri yükləmək üçün qoşul.",
      );
      state.setElapsed("—");
      showNotice(
        language === "en"
          ? `Imported ${importedEnvironments.length} environment(s) and ${importedRequests.length} saved request(s).`
          : `${importedEnvironments.length} mühit və ${importedRequests.length} saxlanmış sorğu idxal edildi.`,
      );
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : "Köçürmə faylını oxumaq mümkün olmadı.",
      );
    }
  }

  return { exportWorkspace, importWorkspace };
}
