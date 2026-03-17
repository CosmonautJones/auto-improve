import { useEffect } from "react";
import { useStore } from "./store.js";
import { useWebSocket } from "./hooks/useWebSocket.js";
import * as api from "./api.js";
import { Sidebar } from "./components/Sidebar.js";
import { Dashboard } from "./components/Dashboard.js";
import { ExperimentDetail } from "./components/ExperimentDetail.js";
import { NewExperimentWizard } from "./components/NewExperimentWizard.js";
import { TemplateLibrary } from "./components/TemplateLibrary.js";

export default function App() {
  const { currentView, setExperiments, setError } = useStore();

  useWebSocket();

  useEffect(() => {
    api.listExperiments().then(setExperiments).catch((e) => setError(e.message));
  }, [setExperiments, setError]);

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        {currentView === "dashboard" && <Dashboard />}
        {currentView === "experiment" && <ExperimentDetail />}
        {currentView === "new-experiment" && <NewExperimentWizard />}
        {currentView === "templates" && <TemplateLibrary />}
      </main>
    </div>
  );
}
