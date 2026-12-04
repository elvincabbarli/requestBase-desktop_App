import type { AppState } from "../hooks/useAppState";
import type { useApiActions } from "../hooks/useApiActions";
import type { useRequestActions } from "../hooks/useRequestActions";
import type { useWorkspaceActions } from "../hooks/useWorkspaceActions";
import { ApiConnection } from "./ApiConnection";
import { DataTransfer } from "./DataTransfer";
import { EndpointSidebar } from "./EndpointSidebar";
import { EnvironmentSwitcher } from "./EnvironmentSwitcher";
import { RequestBuilder } from "./RequestBuilder";
import { RequestHistory } from "./RequestHistory";
import { ResponsePanel } from "./ResponsePanel";
import { SavedRequests } from "./SavedRequests";

type Props = {
  state: AppState;
  apiActions: ReturnType<typeof useApiActions>;
  requestActions: ReturnType<typeof useRequestActions>;
  workspaceActions: ReturnType<typeof useWorkspaceActions>;
  exportWorkspace: () => void;
  importWorkspace: (file: File) => Promise<void>;
  translate: (text: string) => string;
};

export function WorkspacePage({
  state,
  apiActions,
  requestActions,
  workspaceActions,
  exportWorkspace,
  importWorkspace,
  translate: t,
}: Props) {
  return (
    <div className="workspace-layout">
      <EndpointSidebar
        endpoints={state.filteredEndpoints}
        groups={state.groups}
        filter={state.filter}
        activeEndpoint={state.activeEndpoint}
        onFilterChange={state.setFilter}
        onSelect={apiActions.selectEndpoint}
      />
      <main className="main-content">
        <div className="page-intro">
          <div>
            <p className="eyebrow">{t("OPENAPI İLƏ API ALƏTİ")}</p>
            <h1>{t("API sorğularını sına")}</h1>
            <p className="intro-description">
              {t("Sorğunu saxla, yenidən göndər və cavabları müqayisə et.")}
            </p>
          </div>
          <span
            className={
              "connection-badge " + (state.connected ? "is-connected" : "")
            }
          >
            <i />
            {t(state.connected ? "Qoşulub" : "Qoşulmayıb")}
          </span>
        </div>

        <div className="environment-toolbar">
          <EnvironmentSwitcher
            environments={state.environments}
            activeId={state.environment.id}
            activeName={state.environment.name}
            onChange={apiActions.switchEnvironment}
            onAdd={apiActions.addEnvironment}
            onRemove={apiActions.removeEnvironment}
          />
          <DataTransfer
            onExport={exportWorkspace}
            onImport={(file) => {
              void importWorkspace(file);
            }}
          />
        </div>

        <ApiConnection
          baseUrl={state.environment.baseUrl}
          specPath={state.environment.specPath}
          busy={state.busy}
          connected={state.connected}
          onBaseUrlChange={(value) =>
            apiActions.updateEnvironment({ baseUrl: value })
          }
          onSpecPathChange={(value) =>
            apiActions.updateEnvironment({ specPath: value })
          }
          onConnect={() => {
            void apiActions.connectApi();
          }}
        />

        <section className="request-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("SORĞU")}</p>
              <h2>{t("Endpoint-i yoxla")}</h2>
            </div>
            {state.activeEndpoint && (
              <span>
                {t("Qrup:")} {state.activeEndpoint.tag}
              </span>
            )}
          </div>
          {state.activeEndpoint ? (
            <RequestBuilder
              endpoint={state.activeEndpoint}
              parameters={state.parameters}
              body={state.body}
              contentType={state.contentType}
              token={state.token}
              showAuth={state.showAuth}
              busy={state.busy}
              onParameterChange={(key, value) =>
                state.setParameters((current) => ({ ...current, [key]: value }))
              }
              onBodyChange={state.setBody}
              onContentTypeChange={requestActions.changeContentType}
              onTokenChange={apiActions.updateToken}
              onToggleAuth={() => state.setShowAuth((value) => !value)}
              onSend={() => {
                void requestActions.sendRequest();
              }}
            />
          ) : (
            <div className="empty-request">
              {t(
                "Əvvəlcə yuxarıda OpenAPI sənədinə qoşul, sonra siyahıdan endpoint seç.",
              )}
            </div>
          )}
        </section>

        <SavedRequests
          items={state.savedRequests.filter(
            (item) => item.environmentId === state.environment.id,
          )}
          onSave={workspaceActions.saveCurrentRequest}
          onLoad={workspaceActions.loadSavedRequest}
          onRemove={(id) =>
            state.setSavedRequests((items) =>
              items.filter((item) => item.id !== id),
            )
          }
        />
        <ResponsePanel
          status={state.status}
          result={state.result}
          elapsed={state.elapsed}
          previous={state.previousResponse}
        />
        <RequestHistory
          items={state.history.filter(
            (item) => item.environmentId === state.environment.id,
          )}
          onRepeat={workspaceActions.repeatHistoryRecord}
          onDelete={(ids) =>
            state.setHistory((items) =>
              items.filter((item) => !ids.includes(item.id)),
            )
          }
        />
      </main>
    </div>
  );
}
