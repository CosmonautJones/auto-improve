import { useEffect } from "react";
import { connectWebSocket, onWsMessage, disconnectWebSocket } from "../ws.js";
import { useStore } from "../store.js";
import type { WsMessage, Experiment, Run } from "../types.js";

export function useWebSocket() {
  const { updateExperiment, addRun } = useStore();

  useEffect(() => {
    connectWebSocket();

    const unsub = onWsMessage((message: WsMessage) => {
      switch (message.type) {
        case "experiment_updated":
          updateExperiment(message.data as Experiment);
          break;
        case "run_completed":
          addRun(message.data as Run);
          break;
      }
    });

    return () => {
      unsub();
      disconnectWebSocket();
    };
  }, [updateExperiment, addRun]);
}
