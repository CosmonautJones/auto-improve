import type { WsMessage } from "./types.js";

export type WsStatus = "connected" | "reconnecting" | "disconnected";
type WsHandler = (message: WsMessage) => void;
type StatusHandler = (status: WsStatus) => void;

let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let currentStatus: WsStatus = "disconnected";
const handlers = new Set<WsHandler>();
const statusHandlers = new Set<StatusHandler>();

function setStatus(status: WsStatus) {
  if (currentStatus === status) return;
  currentStatus = status;
  for (const handler of statusHandlers) {
    handler(status);
  }
}

function getWsUrl(): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws`;
}

export function connectWebSocket() {
  if (socket?.readyState === WebSocket.OPEN) return;

  setStatus("reconnecting");
  socket = new WebSocket(getWsUrl());

  socket.onopen = () => {
    console.log("[ws] connected");
    setStatus("connected");
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  };

  socket.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data) as WsMessage;
      for (const handler of handlers) {
        handler(message);
      }
    } catch (e) {
      console.error("[ws] parse error:", e);
    }
  };

  socket.onclose = () => {
    console.log("[ws] disconnected, reconnecting in 2s...");
    socket = null;
    setStatus("reconnecting");
    reconnectTimer = setTimeout(connectWebSocket, 2000);
  };

  socket.onerror = () => {
    socket?.close();
  };
}

export function onWsMessage(handler: WsHandler): () => void {
  handlers.add(handler);
  return () => handlers.delete(handler);
}

export function onWsStatus(handler: StatusHandler): () => void {
  statusHandlers.add(handler);
  // Immediately emit current status
  handler(currentStatus);
  return () => statusHandlers.delete(handler);
}

export function getWsStatus(): WsStatus {
  return currentStatus;
}

export function disconnectWebSocket() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  socket?.close();
  socket = null;
  setStatus("disconnected");
}
