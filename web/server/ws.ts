import type { ServerWebSocket } from "bun";
import type { WsMessage } from "./types.js";

const clients = new Set<ServerWebSocket<unknown>>();

export function addClient(ws: ServerWebSocket<unknown>) {
  clients.add(ws);
}

export function removeClient(ws: ServerWebSocket<unknown>) {
  clients.delete(ws);
}

export function broadcast(message: WsMessage) {
  const data = JSON.stringify(message);
  for (const client of clients) {
    try {
      client.send(data);
    } catch {
      clients.delete(client);
    }
  }
}

export function broadcastExperimentUpdate(experimentId: string, experiment: unknown) {
  broadcast({
    type: "experiment_updated",
    experiment_id: experimentId,
    data: experiment,
  });
}

export function broadcastRunStarted(experimentId: string, runData: unknown) {
  broadcast({
    type: "run_started",
    experiment_id: experimentId,
    data: runData,
  });
}

export function broadcastRunProgress(experimentId: string, progress: unknown) {
  broadcast({
    type: "run_progress",
    experiment_id: experimentId,
    data: progress,
  });
}

export function broadcastRunCompleted(experimentId: string, runData: unknown) {
  broadcast({
    type: "run_completed",
    experiment_id: experimentId,
    data: runData,
  });
}

export function broadcastError(experimentId: string, error: unknown) {
  broadcast({
    type: "error",
    experiment_id: experimentId,
    data: error,
  });
}
