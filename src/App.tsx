import "./App.css";
import { useCallback, useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { HomePage } from "./components/HomePage";
import { WorkspacePage } from "./components/WorkspacePage";
import { useApiActions } from "./hooks/useApiActions";
import { useAppState } from "./hooks/useAppState";
import { useRequestActions } from "./hooks/useRequestActions";
import { useWorkspaceActions } from "./hooks/useWorkspaceActions";
import { useWorkspaceTransfer } from "./hooks/useWorkspaceTransfer";
import { tr, useLanguage } from "./i18n";

function App() {
  const { language } = useLanguage();
  const [view, setView] = useState<"home" | "workspace">("home");
  const [notice, setNotice] = useState("");
  const showNotice = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 5000);
  }, []);
  const translate = useCallback(
    (text: string) => tr(language, text),
    [language],
  );

  const state = useAppState(showNotice);
  const requestActions = useRequestActions(state, showNotice);
  const apiActions = useApiActions(state, {
    showNotice,
    cancelCurrentRequest: requestActions.cancelCurrentRequest,
    openWorkspace: () => setView("workspace"),
  });
  const workspaceActions = useWorkspaceActions(state, {
    switchEnvironment: apiActions.switchEnvironment,
    sendRequest: requestActions.sendRequest,
    setView,
    showNotice,
  });
  const transferActions = useWorkspaceTransfer(state, language, showNotice);

  return (
    <div className="app-shell">
      <AppHeader
        connected={state.connected}
        theme={state.theme}
        onThemeChange={state.setTheme}
        onHome={() => setView("home")}
      />
      {view === "home" ? (
        <HomePage
          environments={state.environments}
          endpointCache={state.endpointCache}
          savedRequests={state.savedRequests}
          history={state.history}
          activeEnvironmentId={state.environment.id}
          onOpenEnvironment={workspaceActions.openEnvironment}
          onOpenSavedRequest={workspaceActions.loadSavedRequest}
          onOpenHistoryRequest={workspaceActions.openHistoryRequest}
        />
      ) : (
        <WorkspacePage
          state={state}
          apiActions={apiActions}
          requestActions={requestActions}
          workspaceActions={workspaceActions}
          exportWorkspace={transferActions.exportWorkspace}
          importWorkspace={transferActions.importWorkspace}
          translate={translate}
        />
      )}
      {notice && (
        <div className="notice" role="status">
          {translate(notice)}
        </div>
      )}
    </div>
  );
}

export default App;
